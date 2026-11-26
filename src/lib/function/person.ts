import { itemCollection, personCollection } from "#/lib/server/storage/table";

export function renamePerson(personId: string, name: string) {
	const trimmed = name.trim();
	if (!trimmed) return;
	personCollection.update(personId, (draft) => {
		draft.name = trimmed;
	});
}

export function deletePeople(personIds: string[]) {
	if (!personIds.length) return;
	const ids = new Set(personIds);
	for (const item of itemCollection.toArray) {
		if (!item.assignments?.some((unit) => unit.some((id) => ids.has(id)))) continue;
		itemCollection.update(item.id, (draft) => {
			draft.assignments = draft.assignments?.map((unit) => unit.filter((id) => !ids.has(id)));
		});
	}
	personCollection.delete(personIds);
}
