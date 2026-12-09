export const COLUMNS = [
  { id: 'backlog', title: 'Backlog', hint: 'Not started yet' },
  { id: 'progress', title: 'In progress', hint: 'Being worked on' },
  { id: 'review', title: 'Review', hint: 'Waiting on feedback' },
  { id: 'done', title: 'Done', hint: 'Shipped' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low', weight: 1 },
  { id: 'medium', label: 'Medium', weight: 2 },
  { id: 'high', label: 'High', weight: 3 },
];

export const PEOPLE = [
  { id: 'am', name: 'Abdo M.', role: 'Frontend' },
  { id: 'sk', name: 'Sara K.', role: 'Design' },
  { id: 'mo', name: 'Mohamed O.', role: 'Backend' },
  { id: 'nh', name: 'Nour H.', role: 'QA' },
];

const today = new Date();
const inDays = (days) => {
  const date = new Date(today);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

export const SEED_TASKS = [
  { id: 't1', title: 'Design the empty states for the board', column: 'backlog', priority: 'medium', assignee: 'sk', due: inDays(4), tag: 'Design' },
  { id: 't2', title: 'Add keyboard shortcuts for moving cards', column: 'backlog', priority: 'low', assignee: 'am', due: inDays(9), tag: 'Frontend' },
  { id: 't3', title: 'Persist filters between sessions', column: 'backlog', priority: 'low', assignee: 'am', due: inDays(12), tag: 'Frontend' },
  { id: 't4', title: 'Wire drag and drop between columns', column: 'progress', priority: 'high', assignee: 'am', due: inDays(1), tag: 'Frontend' },
  { id: 't5', title: 'Write the API contract for task history', column: 'progress', priority: 'medium', assignee: 'mo', due: inDays(2), tag: 'Backend' },
  { id: 't6', title: 'Review colour contrast on priority chips', column: 'review', priority: 'medium', assignee: 'sk', due: inDays(0), tag: 'Design' },
  { id: 't7', title: 'Set up the deploy pipeline', column: 'done', priority: 'high', assignee: 'mo', due: inDays(-3), tag: 'DevOps' },
  { id: 't8', title: 'Write the first round of regression tests', column: 'done', priority: 'medium', assignee: 'nh', due: inDays(-5), tag: 'QA' },
];
