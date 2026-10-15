// Nested `address` and boolean `active` show off dot-path keys and non-string values.
// prettier-ignore
export const users = [
  { id: 1, name: "Olivia Martin", email: "olivia@acme.io", role: "Admin", active: true, address: { city: "Berlin", country: "Germany" }, joinedAt: "2024-02-11" },
  { id: 2, name: "Jackson Lee", email: "jackson@north.dev", role: "Editor", active: true, address: { city: "Toronto", country: "Canada" }, joinedAt: "2024-05-03" },
  { id: 3, name: "Isabella Nguyen", email: "bella@studio.co", role: "Viewer", active: false, address: { city: "Hanoi", country: "Vietnam" }, joinedAt: "2024-07-19" },
  { id: 4, name: "William Kim", email: "will@kimlabs.com", role: "Editor", active: true, address: { city: "Seoul", country: "South Korea" }, joinedAt: "2024-09-27" },
  { id: 5, name: "Sofia Davis", email: "sofia@davis.me", role: "Admin", active: true, address: { city: "Austin", country: "USA" }, joinedAt: "2025-01-08" },
  { id: 6, name: "Liam Johnson", email: "liam@orbit.app", role: "Viewer", active: false, address: { city: "Dublin", country: "Ireland" }, joinedAt: "2025-03-15" },
  { id: 7, name: "Ava Rodriguez", email: "ava@pixel.design", role: "Editor", active: true, address: { city: "Madrid", country: "Spain" }, joinedAt: "2025-06-02" },
  { id: 8, name: "Noah Patel", email: "noah@patel.dev", role: "Viewer", active: true, address: { city: "Mumbai", country: "India" }, joinedAt: "2025-08-21" },
  { id: 9, name: "Mia Thompson", email: "mia@bloom.shop", role: "Editor", active: false, address: { city: "Sydney", country: "Australia" }, joinedAt: "2025-11-30" },
  { id: 10, name: "Ethan Brown", email: "ethan@brown.io", role: "Admin", active: true, address: { city: "London", country: "UK" }, joinedAt: "2026-02-14" },
];
