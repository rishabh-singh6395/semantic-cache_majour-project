
const conceptRules = [
    {
        specific: ["binary search tree", "bst"],
        general: ["binary tree"]
    }
];

function normalizeText(text) {
    return text.toLowerCase().trim();
}

export function hasConceptMismatch(cachedQuestion, newQuestion) {
    const cached = normalizeText(cachedQuestion);
    const incoming = normalizeText(newQuestion);

    for (const rule of conceptRules) {
        const incomingIsSpecific = rule.specific.some(
            concept => incoming.includes(concept)
        );

        const cachedIsSpecific = rule.specific.some(
            concept => cached.includes(concept)
        );

        const cachedIsGeneral = rule.general.some(
            concept => cached.includes(concept)
        );

        if (incomingIsSpecific && cachedIsGeneral && !cachedIsSpecific) {
            return true;
        }
    }

    return false;
}
