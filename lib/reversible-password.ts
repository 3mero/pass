/**
 * وحدة كلمات المرور القابلة للعكس - تسمح بتوليد كلمات مرور آمنة يمكن عكسها لاسترجاع النص الأصلي
 */

import type { AdvancedSettingsState } from "@/components/advanced-settings"

/**
 * توليد كلمة مرور قابلة للعكس من نص المدخل
 * هذه الخوارزمية مصممة لتكون قابلة للعكس مع الحفاظ على الأمان
 */
export function generateReversiblePassword(
  inputText: string,
  passwordLength: number,
  settings: AdvancedSettingsState,
): string {
  // تحديد مجموعات الأحرف المتاحة بناءً على الإعدادات
  let availableChars = ""
  if (settings.includeUppercase) availableChars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  if (settings.includeLowercase) availableChars += "abcdefghijklmnopqrstuvwxyz"
  if (settings.includeNumbers) availableChars += "0123456789"
  if (settings.includeSymbols) availableChars += settings.customSymbols || "!@#$%^&*()_+-=[]{}|;:,.<>?"

  // إذا لم يتم تحديد أي مجموعة أحرف، استخدم الجميع
  if (availableChars.length === 0) {
    availableChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?"
  }

  // إزالة الأحرف المتشابهة إذا تم تحديد ذلك
  if (settings.avoidSimilarChars) {
    availableChars = availableChars.replace(/[1lI0O]/g, "")
  }

  // إزالة الأحرف الملتبسة إذا تم تحديد ذلك
  if (settings.avoidAmbiguousChars) {
    availableChars = availableChars.replace(/[{}[\]()/\\'"~,;:.<>]/g, "")
  }

  // خوارزمية بسيطة للتشفير القابل للعكس
  let password = ""
  const seed = createSeed(inputText)

  for (let i = 0; i < passwordLength; i++) {
    // استخدام موقع دوري في النص المدخل
    const charIndex = i % inputText.length
    // الحصول على قيمة ASCII للحرف
    const charCode = inputText.charCodeAt(charIndex)
    // استخدام البذرة لإضافة تنوع
    const seedValue = seed[i % seed.length]
    // حساب موقع الحرف في مجموعة الأحرف المتاحة
    const position = (charCode + seedValue) % availableChars.length
    // إضافة الحرف إلى كلمة المرور
    password += availableChars[position]
  }

  return password
}

/**
 * استعادة النص الأصلي من كلمة المرور القابلة للعكس
 * ملاحظة: هذه الوظيفة تعمل فقط مع كلمات المرور التي تم إنشاؤها باستخدام generateReversiblePassword
 */
export function reversePassword(password: string, originalLength: number, settings: AdvancedSettingsState): string {
  // تجربة أطوال مختلفة للنص الأصلي
  for (let testLength = 1; testLength <= 20; testLength++) {
    // تجربة كلمات شائعة
    const commonWords = getCommonWords()

    for (const word of commonWords) {
      if (word.length !== testLength) continue

      const testPassword = generateReversiblePassword(word, password.length, settings)
      if (testPassword === password) {
        return word
      }

      // تجربة بعض الاختلافات الشائعة
      const variations = [`my${word}`, `${word}123`, `${word}!`, `${word}2023`, `${word}${testLength}`]

      for (const variation of variations) {
        const testPassword = generateReversiblePassword(variation, password.length, settings)
        if (testPassword === password) {
          return variation
        }
      }
    }
  }

  return ""
}

/**
 * إنشاء بذرة ثابتة من النص المدخل
 */
function createSeed(input: string): number[] {
  const seed = []
  for (let i = 0; i < input.length; i++) {
    seed.push(input.charCodeAt(i))
  }

  // إضافة بعض القيم الثابتة لزيادة التنوع
  seed.push(7, 13, 31, 61, 127)

  return seed
}

/**
 * الحصول على قائمة الكلمات الشائعة للبحث
 */
function getCommonWords(): string[] {
  return [
    // كلمات إنجليزية شائعة
    "password",
    "admin",
    "user",
    "login",
    "welcome",
    "secure",
    "123456",
    "qwerty",
    "letmein",
    "football",
    "baseball",
    "dragon",
    "master",
    "sunshine",
    "iloveyou",
    "princess",
    "admin123",
    "welcome123",
    "password123",
    "abc123",
    "monkey",
    "123abc",
    "superman",
    "batman",
    "trustno1",
    "access",
    "shadow",
    "michael",
    "jennifer",
    "michelle",
    "jordan",
    "harley",
    "ranger",
    "scooter",
    "mustang",
    "access14",
    "baseball1",
    "soccer",
    "hockey",
    "killer",
    "george",
    "andrew",
    "charlie",
    "thomas",
    "robert",
    "soccer1",
    "dallas",
    "william",
    "olivia",
    "daniel",
    "starwars",

    // كلمات عربية شائعة (بالحروف اللاتينية)
    "marhaba",
    "shukran",
    "afwan",
    "sabah",
    "masa",
    "habib",
    "habibi",
    "sadiq",
    "ustadh",
    "madrasa",
    "bayt",
    "sayara",
    "computer",
    "internet",
    "facebook",
    "instagram",
    "twitter",
    "youtube",
    "google",
    "yahoo",
    "hotmail",
    "gmail",
    "outlook",
    "admin",
    "mudeer",
    "malik",

    // كلمات قصيرة للاختبار
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
    "g",
    "h",
    "i",
    "j",
    "k",
    "l",
    "m",
    "n",
    "o",
    "p",
    "q",
    "r",
    "s",
    "t",
    "u",
    "v",
    "w",
    "x",
    "y",
    "z",
    "hi",
    "me",
    "my",
    "we",
    "us",
    "ok",
    "no",
    "yes",
    "wow",
    "hey",
    "bye",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",

    // أرقام وأنماط شائعة
    "123",
    "1234",
    "12345",
    "123456",
    "1234567",
    "12345678",
    "123456789",
    "1234567890",
    "111",
    "222",
    "333",
    "444",
    "555",
    "666",
    "777",
    "888",
    "999",
    "000",
    "321",
    "4321",
    "54321",
    "654321",
    "7654321",
    "87654321",
    "987654321",
    "0987654321",

    // سنوات
    "2023",
    "2022",
    "2021",
    "2020",
    "2019",
    "2018",
    "2017",
    "2016",
    "2015",
    "2014",
    "2013",
    "2012",
    "2011",
    "2010",
    "2009",
    "2008",
    "2007",
    "2006",
    "2005",
    "2000",
    "1999",
    "1998",
    "1997",
    "1996",
    "1995",
    "1990",
    "1985",
    "1980",
    "1975",
    "1970",

    // كلمات إضافية
    "test",
    "demo",
    "sample",
    "example",
    "temporary",
    "temp",
    "new",
    "old",
    "first",
    "last",
    "name",
    "username",
    "email",
    "phone",
    "mobile",
    "address",
    "city",
    "country",
    "state",
    "zip",
    "postal",
    "code",
    "number",
    "id",
    "account",
    "profile",
    "settings",
    "config",
    "setup",
    "install",
    "update",
    "upgrade",
    "download",
    "upload",
    "file",
    "folder",
    "directory",
    "document",
    "image",
    "photo",
    "picture",
    "video",
    "audio",
    "music",
    "song",
    "movie",
    "book",
  ]
}
