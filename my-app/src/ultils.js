export const isJsonString = (str) => {
    try {
        JSON.parse(str)
    } catch (error) {
        return false
    }
    return true
}

export function getItem(label, key, icon, children, type) {
    return {
        key,
        icon,
        children,
        label,
        type,
    };
}