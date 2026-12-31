import { useEffect, useState } from "react";

/**
 * Staff who can be responsible for a kind of request.
 * @param {{ getAssignees: () => Promise<object[]> }} service one of services/leadService.js
 */
export function useAssignees(service) {
  const [assignees, setAssignees] = useState([]);

  useEffect(() => {
    let active = true;
    service
      .getAssignees()
      .then((list) => active && setAssignees(list))
      .catch((error) => console.error(error));
    return () => {
      active = false;
    };
  }, [service]);

  return assignees;
}
