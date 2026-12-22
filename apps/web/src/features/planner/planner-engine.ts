import { PLANNER_TOPICS, type PlannerTopic } from '@/content/site';

export interface TopicHit {
  topic: PlannerTopic;
  index: number;
}

export interface PlannerPlan {
  need: string;
  services: string[];
  similarWork: string[];
  body: string;
}

/** Match typed needs and picked topics against the service catalogue. */
export function findPlannerHits(
  idea: string,
  picked: ReadonlySet<number>,
): TopicHit[] {
  const text = idea.trim();

  return PLANNER_TOPICS.map((topic, index) => ({ topic, index })).filter(
    ({ topic, index }) =>
      picked.has(index) ||
      (text.length > 0 && new RegExp(topic.pattern, 'i').test(text)),
  );
}

/** Keep project names unique and in the order they were matched. */
export function uniqueProjects(hits: TopicHit[]): string[] {
  return Array.from(
    new Set(hits.map(({ topic }) => topic.project).filter(Boolean)),
  );
}

/** Build one plan object for the save request and the email draft. */
export function buildPlannerPlan(idea: string, hits: TopicHit[]): PlannerPlan {
  const services = hits.map(({ topic }) => topic.name);
  const similarWork = uniqueProjects(hits);
  const need = idea.trim() || `Selected topics: ${services.join(', ')}`;
  const body = `Services: ${services.join(', ')}\nNeed: ${idea}`;

  return { need, services, similarWork, body };
}
