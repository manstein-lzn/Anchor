//! Completed task visibility is a projection of ownership, plans and Runs;
//! no archive marker can outlive a newly admitted task or an edited Graph.
use super::*;
use crate::application::{scheduling::GraphScheduleReference, storage, task_results};
use anchor_platform_session::SessionError;
use tokio_util::sync::CancellationToken;

// A missing Session was explicitly deleted after checking its references. An
// existing Session with no receipt for a Run is *not* evidence of delivery.
#[derive(Default)]
struct CatalogReceipts {
    settled: BTreeMap<(String, String), Option<BTreeSet<String>>>,
}

impl CatalogReceipts {
    fn handled(
        &mut self,
        app: &RunApplication,
        origin: &TaskOrigin,
        run: &str,
    ) -> Result<bool, ApplicationError> {
        let Some(session) = &origin.session else {
            return Ok(true);
        };
        let key = (origin.owner.clone(), session.clone());
        let ids = match self.settled.entry(key) {
            std::collections::btree_map::Entry::Occupied(entry) => entry.into_mut(),
            std::collections::btree_map::Entry::Vacant(entry) => {
                let sessions = crate::assistant::sessions(&app.data_root).map_err(storage)?;
                entry.insert(
                    match sessions.settled_task_result_ids(&origin.owner, session) {
                        Ok(ids) => Some(ids),
                        Err(SessionError::Missing) => None,
                        Err(error) => return Err(storage(error)),
                    },
                )
            }
        };
        Ok(ids
            .as_ref()
            .is_none_or(|ids| ids.contains(&task_results::result_id(run))))
    }
}

impl RunApplication {
    pub(in crate::application) fn completed_task_graphs(
        &self,
        names: &[String],
        schedules: Option<&[GraphScheduleReference]>,
        cancel: &CancellationToken,
    ) -> Result<BTreeSet<String>, ApplicationError> {
        let Some(schedules) = schedules else {
            return Ok(BTreeSet::new());
        };
        let channels = self.channel_snapshots()?;
        let graphs::ImpactScan::Read {
            bundles,
            considered,
            total,
            missing,
        } = self.impact_scan()
        else {
            return Ok(BTreeSet::new());
        };
        if graphs::coverage_of(considered, total, missing) != graphs::ImpactCoverage::Complete {
            return Ok(BTreeSet::new());
        }
        let mut called = BTreeSet::new();
        let mut selected = BTreeSet::new();
        for (_, bundle) in bundles {
            for target in self.snapshot_call_targets(&bundle.snapshot) {
                called.insert(target?);
            }
            selected.extend(
                bundle
                    .snapshot
                    .nodes
                    .into_iter()
                    .flat_map(|node| node.plugins)
                    .filter_map(|plugin| plugin.graph_tasks)
                    .flat_map(|policy| policy.graphs),
            );
        }
        let mut candidates = Vec::new();
        let mut successful = BTreeMap::<_, Vec<&str>>::new();
        for name in names {
            if selected.contains(name)
                || channels.iter().any(|channel| channel.graph == *name)
                || self
                    .configured_graph
                    .as_ref()
                    .is_some_and(|(graph, _)| name == graph)
                || schedules
                    .iter()
                    .any(|plan| plan.graph == *name && (!plan.once || plan.enabled))
            {
                continue;
            }
            let Ok(Some(owned)) = self.task_graph_ownership_record(name) else {
                continue;
            };
            let Ok(identity) = crate::run_metadata::graph_identity(&self.graph_bundle_path(name))
            else {
                continue;
            };
            if owned.graph == *name && !called.contains(&identity) {
                successful.entry(identity.clone()).or_default();
                candidates.push((owned, identity));
            }
        }
        if candidates.is_empty() {
            return Ok(BTreeSet::new());
        }

        // Stream each Run once for all candidate identities. Static calls in
        // unfinished snapshots count even after the caller's definition changes.
        let run_ids = self.run_ids()?;
        for id in &run_ids {
            if cancel.is_cancelled() {
                return Err(storage("Graph list cancelled"));
            }
            let Some(view) = self.read_run(id)? else {
                return Ok(BTreeSet::new());
            };
            if !view.is_settled() || view.active() {
                for target in self.snapshot_call_targets(view.progress().snapshot) {
                    successful.remove(&target?);
                }
            }
            if let Some(metadata) = self.metadata(id)? {
                let identity = crate::run_metadata::graph_identity(&metadata.bundle_source)?;
                if view.active() || !view.has_succeeded() {
                    successful.remove(&identity);
                } else if let Some(ids) = successful.get_mut(&identity) {
                    ids.push(id);
                }
            }
        }
        let mut retained = BTreeSet::new();
        self.visit_subscription_runs(|run| {
            retained.insert(run.to_owned());
            Ok(())
        })?;
        let references = self.task_references()?;
        let mut receipts = CatalogReceipts::default();
        let mut completed = BTreeSet::new();
        'graph: for (owned, identity) in candidates {
            let Some(ids) = successful.get(&identity) else {
                continue;
            };
            if ids.is_empty() || ids.iter().any(|id| retained.contains(*id)) {
                continue;
            }
            let Ok((_, bundle)) = self.load_graph(&owned.graph) else {
                continue;
            };
            let Ok(digest) = bundle.snapshot.digest() else {
                continue;
            };
            let mut accepted = BTreeSet::new();
            // Failure to prove any individual task complete keeps it visible.
            for &id in ids {
                if cancel.is_cancelled() {
                    return Err(storage("Graph list cancelled"));
                }
                let Some(metadata) = references.retained.get(id) else {
                    continue 'graph;
                };
                let Some(origin) = metadata.task.as_ref() else {
                    continue 'graph;
                };
                if origin.scope_key() != owned.scope
                    || crate::run_metadata::graph_identity(&self.graph_bundle_path(&origin.graph))
                        .as_ref()
                        .ok()
                        != Some(&owned.source)
                    || metadata.graph_digest != digest
                    || !receipts.handled(self, origin, id).unwrap_or(false)
                    || self.check_task_tree(&references, metadata).is_err()
                {
                    continue 'graph;
                }
                if let Some(request) = &metadata.request {
                    accepted.insert(&request.id);
                }
            }
            // Direct tasks need no plan. Each retained once plan still needs its
            // exact successful admission; an unused draft is not complete.
            if schedules
                .iter()
                .filter(|plan| plan.graph == owned.graph)
                .all(|plan| accepted.contains(&plan.request_id))
            {
                completed.insert(owned.graph);
            }
        }
        // A Run admitted before an earlier result was handled may also call
        // another candidate. Recheck just the IDs; let the next poll recompute.
        if !completed.is_empty() && self.run_ids()? != run_ids {
            completed.clear();
        }
        Ok(completed)
    }
}
