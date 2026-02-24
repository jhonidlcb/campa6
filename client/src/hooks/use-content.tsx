import { useQuery } from "@tanstack/react-query";
import { type News, type Proposal, type Activity } from "@shared/schema";

export function useNews() {
  return useQuery<News[]>({
    queryKey: ["/api/news"],
  });
}

export function useProposals() {
  return useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
  });
}

export function useActivities() {
  return useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });
}
