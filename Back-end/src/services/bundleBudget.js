function readBundleBudget(bundle) {
    const fail = () => Object.assign(new Error('The saved bundle has no valid book budget.'), { code: 'INVALID_BUNDLE', status: 422 });
    try {
        const parse = value => typeof value === 'string' ? JSON.parse(value) : value;
        const profile = parse(bundle.Profile_snapshot);
        const summary = parse(bundle.Summary);
        const budget = profile?.budgetVnd ?? summary?.budgetVnd;
        if (!Number.isSafeInteger(budget) || budget <= 0) throw fail();
        return budget;
    } catch { throw fail(); }
}
module.exports = { readBundleBudget };
