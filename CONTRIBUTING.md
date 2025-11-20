# دليل المساهمة

نرحب بمساهماتك في تحسين نظام صرح الإتقان! يرجى قراءة هذا الدليل قبل المساهمة.

## 📋 جدول المحتويات

1. [البدء](#البدء)
2. [معايير الكود](#معايير-الكود)
3. [عملية المساهمة](#عملية-المساهمة)
4. [الإبلاغ عن الأخطاء](#الإبلاغ-عن-الأخطاء)
5. [اقتراح ميزات جديدة](#اقتراح-ميزات-جديدة)

## البدء

### المتطلبات
- Node.js 16+
- npm أو yarn
- Git

### إعداد بيئة التطوير

```bash
# استنساخ المشروع
git clone <repository-url>
cd sarh-hr-pro

# تثبيت الحزم
npm install

# نسخ ملف البيئة
cp .env.example .env.local

# تشغيل التطبيق
npm run dev
```

## معايير الكود

### تنظيم الملفات

```
src/
├── components/     # مكونات قابلة لإعادة الاستخدام
├── pages/         # صفحات التطبيق
├── hooks/         # Custom Hooks
├── contexts/      # React Contexts
├── utils/         # وظائف مساعدة
├── config/        # ملفات التكوين
└── api/          # طبقة API
```

### قواعد التسمية

#### المكونات
```javascript
// استخدم PascalCase للمكونات
// EmployeeCard.jsx
export const EmployeeCard = ({ employee }) => {
  return <div>...</div>;
};
```

#### Hooks
```javascript
// استخدم camelCase مع بادئة use
// useEmployees.js
export const useEmployees = () => {
  // ...
};
```

#### الوظائف المساعدة
```javascript
// استخدم camelCase
// helpers.js
export const formatDate = (date) => {
  // ...
};
```

#### الثوابت
```javascript
// استخدم UPPER_CASE
const MAX_RETRY_COUNT = 3;
const API_TIMEOUT = 30000;
```

### معايير الكتابة

#### استخدام الـ JSDoc
```javascript
/**
 * تنسيق التاريخ إلى صيغة محددة
 * @param {Date|string} date - التاريخ المراد تنسيقه
 * @param {string} format - صيغة التنسيق
 * @returns {string} التاريخ المنسق
 */
export const formatDate = (date, format = 'dd/MM/yyyy') => {
  // ...
};
```

#### معالجة الأخطاء
```javascript
// دائماً استخدم try-catch
try {
  const data = await fetchData();
  return data;
} catch (error) {
  console.error('Error fetching data:', error);
  throw error;
}
```

#### التعليقات
```javascript
// ✅ جيد - تعليقات واضحة ومفيدة
// حساب المسافة بين نقطتين جغرافيتين
const distance = calculateDistance(lat1, lon1, lat2, lon2);

// ❌ سيء - تعليقات واضحة من الكود
// إنشاء متغير x
const x = 5;
```

### أفضل الممارسات

#### المكونات

```javascript
// ✅ مكون محسّن
import React, { memo } from 'react';
import PropTypes from 'prop-types';

const EmployeeCard = memo(({ employee, onClick }) => {
  return (
    <div onClick={() => onClick(employee.id)}>
      <h3>{employee.name}</h3>
      <p>{employee.position}</p>
    </div>
  );
});

EmployeeCard.propTypes = {
  employee: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    position: PropTypes.string,
  }).isRequired,
  onClick: PropTypes.func,
};

export default EmployeeCard;
```

#### Hooks

```javascript
// ✅ استخدام Custom Hooks
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export const useEmployees = (filters = {}) => {
  return useQuery({
    queryKey: ['employees', filters],
    queryFn: () => base44.entities.Employee.list(),
    staleTime: 5 * 60 * 1000, // 5 دقائق
  });
};
```

#### معالجة الأخطاء

```javascript
// ✅ معالجة شاملة للأخطاء
import { handleApiError } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const { toast } = useToast();

try {
  const result = await createEmployee(data);
  toast({
    title: 'تم بنجاح',
    description: 'تم إضافة الموظف بنجاح',
  });
} catch (error) {
  const message = handleApiError(error, 'إضافة موظف');
  toast({
    variant: 'destructive',
    title: 'خطأ',
    description: message,
  });
}
```

## عملية المساهمة

### 1. Fork المشروع
انقر على زر "Fork" في أعلى الصفحة

### 2. إنشاء فرع جديد
```bash
git checkout -b feature/amazing-feature
# أو
git checkout -b fix/bug-fix
```

### 3. التأكد من جودة الكود
```bash
# تشغيل Linter
npm run lint

# بناء المشروع للتأكد من عدم وجود أخطاء
npm run build
```

### 4. Commit التغييرات
```bash
git commit -m "feat: إضافة ميزة رائعة"
# أو
git commit -m "fix: إصلاح خطأ في تسجيل الحضور"
```

#### معايير رسائل Commit

استخدم Conventional Commits:

- `feat:` - ميزة جديدة
- `fix:` - إصلاح خطأ
- `docs:` - تغييرات في التوثيق
- `style:` - تنسيق الكود (لا تؤثر على المنطق)
- `refactor:` - إعادة هيكلة الكود
- `perf:` - تحسينات الأداء
- `test:` - إضافة اختبارات
- `chore:` - مهام صيانة

### 5. Push للفرع
```bash
git push origin feature/amazing-feature
```

### 6. إنشاء Pull Request
- اذهب إلى المشروع الأصلي
- انقر على "New Pull Request"
- اختر فرعك
- أضف وصفاً واضحاً للتغييرات

## الإبلاغ عن الأخطاء

### قبل الإبلاغ
- تأكد من أن المشكلة لم يتم الإبلاغ عنها مسبقاً
- تحقق من أنك تستخدم أحدث إصدار

### كتابة تقرير الخطأ

استخدم القالب التالي:

```markdown
## وصف المشكلة
وصف واضح ومختصر للمشكلة

## خطوات إعادة إنتاج المشكلة
1. اذهب إلى '...'
2. انقر على '...'
3. قم بالتمرير إلى '...'
4. لاحظ الخطأ

## السلوك المتوقع
وصف واضح لما كنت تتوقع حدوثه

## لقطات الشاشة
إن أمكن، أضف لقطات شاشة

## البيئة
- المتصفح: [مثال: Chrome 90]
- نظام التشغيل: [مثال: Windows 10]
- إصدار التطبيق: [مثال: 1.0.0]

## معلومات إضافية
أي سياق آخر حول المشكلة
```

## اقتراح ميزات جديدة

### قبل الاقتراح
- تحقق من أن الميزة غير موجودة
- ابحث في القضايا المفتوحة

### كتابة اقتراح الميزة

```markdown
## وصف الميزة
وصف واضح للميزة المقترحة

## المشكلة التي تحلها
اشرح المشكلة التي ستحلها هذه الميزة

## الحل المقترح
وصف تفصيلي لكيفية عمل الميزة

## البدائل المحتملة
أي حلول بديلة فكرت فيها

## معلومات إضافية
أي سياق آخر أو لقطات شاشة
```

## قواعد السلوك

### تعهداتنا
- بيئة ترحيبية وشاملة
- احترام وجهات النظر المختلفة
- قبول النقد البناء

### السلوكيات غير المقبولة
- اللغة أو الصور غير اللائقة
- التعليقات المهينة
- المضايقة العامة أو الخاصة

## الترخيص

بمساهمتك، فإنك توافق على أن مساهماتك ستكون مرخصة بموجب نفس ترخيص المشروع (MIT).

## الأسئلة؟

إذا كان لديك أي أسئلة، لا تتردد في:
- فتح Issue
- التواصل عبر app@base44.com

---

شكراً لمساهمتك! 🚀
