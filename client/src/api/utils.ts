export type TagType = "Appointments" | "Appointment" | "Customers" | "Customer";

export function providesListTags<R extends { items: { id: string }[] }, T extends string>(
  resultsWithIds: R | undefined,
  tagType: T,
  listId: string = "LIST"
) {
  return resultsWithIds
    ? [
        { type: tagType, id: listId },
        ...resultsWithIds.items.map(({ id }) => ({ type: tagType, id })),
      ]
    : [{ type: tagType, id: listId }];
}
