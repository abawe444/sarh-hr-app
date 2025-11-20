/**
 * إنشاء رابط الصفحة من اسم الصفحة
 * @param {string} pageName - اسم الصفحة
 * @returns {string} رابط الصفحة
 */
export function createPageUrl(pageName) {
    if (!pageName) return '/';
    return '/' + pageName.toLowerCase().replace(/ /g, '-');
}

export default createPageUrl;
