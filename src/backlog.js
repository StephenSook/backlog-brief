import api, { route } from '@forge/api';

/** What the brief says about a board: how many items wait in its backlog, and the first page of them. */
export async function backlogBrief(boardId) {
  const answer = await api.asUser().requestJira(route`/rest/software/1.0/board/${boardId}/backlog?fields=summary`);
  if (!answer.ok) throw new Error(`Jira answered ${answer.status}`);
  const page = await answer.json();
  // The new call has no total, so ask Jira's approximate count call.
  const count = await api.asUser().requestJira(route`/rest/software/1.0/board/${boardId}/backlog/approximate-count`);
  if (!count.ok) throw new Error(`Backlog count failed: ${count.status}`);
  const total = (await count.json()).count;
  return {
    waiting: total,
    next: page.issues.map((issue) => ({ key: issue.key, summary: issue.fields.summary })),
  };
}
