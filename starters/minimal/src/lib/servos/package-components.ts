import type { Package, PackageComponent } from "./types"

export interface PackageComponentGroup {
  component: PackageComponent
  copies: PackageComponent[]
}

export function packageComponentGroups(servosPackage: Package): PackageComponentGroup[] {
  return servosPackage.component_groups.map((ids) => {
    const copies = servosPackage.components.filter((component) => ids.includes(component.public_id))
    return { component: copies[0], copies }
  })
}
