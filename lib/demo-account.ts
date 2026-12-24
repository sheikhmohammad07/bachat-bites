/**
 * Demo foodie profile used until real authentication lands. Keeping the id and
 * profile in one place lets the order DAL swap over to a real session later
 * without changing callers.
 */
export const DEMO_CUSTOMER = {
  id: "demo-customer",
  name: "Ayesha Khan",
  initials: "AK",
  email: "ayesha@bachatbites.pk",
  area: "Clifton, Karachi",
  roleLabel: "Foodie · Clifton, Karachi",
} as const;
