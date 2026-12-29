export function expireSessionIfActive(isActive, storage, onExpired) {
  if (!isActive) return false;

  storage.removeItem("stockflow-token");
  onExpired();
  return true;
}
