import api, { route } from '@forge/api';

/** What the brief says about a board: how many items wait in its backlog, and the first page of them. */
export async function backlogBrief(boardId) {
  const answer = await api.asUser().requestJira(route`/rest/software/1.0/board/${boardId}/backlog?fields=summary`);
  if (!answer.ok) throw new Error(`Jira answered ${answer.status}`);
  const page = await answer.json();
  let total = page.issues.length;
  let nextPageToken = page.nextPageToken;
  while (nextPageToken) {
    const more = await api.asUser().requestJira(route`/rest/software/1.0/board/${boardId}/backlog?fields=summary&nextPageToken=${nextPageToken}`);
    if (!more.ok) throw new Error(`Jira answered ${more.status}`);
    const next = await more.json();
    total += next.issues.length;
    nextPageToken = next.nextPageToken;
  }
  return {
    waiting: total,
    next: page.issues.map((issue) => ({ key: issue.key, summary: issue.fields.summary })),
  };
}
