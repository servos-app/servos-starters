import { useResource } from "./use-resource"

export function useAccommodations() {
  const { data, ...state } = useResource("accommodations", (client) => client.accommodations())
  return { accommodations: data, ...state }
}
