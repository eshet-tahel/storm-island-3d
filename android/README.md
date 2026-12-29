# אי הסערה 3D לאנדרואיד

גרסה 1.0.0 (1), מזהה `com.eshettahel.stormisland3d`. נדרש Android 9 ומעלה ו־Android System WebView עדכני. יעד API 36. בטלפונים המשחק לרוחב. במסכים גדולים Android עשוי לבחור כיוון אחר.

## בדיקה משפחתית

ב־Actions בחרו בהרצת Android ירוקה של הקומיט הרצוי. הורידו את Storm-debug-APK, חלצו והשוו את SHA256SUMS באמצעות `sha256sum -c SHA256SUMS`. התקינו רק את ה־APK לבדיקה. מפתח הבדיקה זמני ועשוי להשתנות בין הרצות. הסרת האפליקציה מוחקת את ההישגים המקומיים.

1. פתחו לראשונה במצב טיסה. נסו אימון ומשחק יחיד, תנועה וירי בו זמנית, בנייה וחזרה. עברו לרקע וחזרו ובדקו שהמשחק מושהה והשמע נעצר.
2. הפעילו רשת. צרו חדר והצטרפו מה[אתר](https://storm-island-battle-3d.springypuffin4.chatgpt.site/). נסו גם בכיוון ההפוך. בשדה קוד החדר אפשר להדביק קישור מלא מהאתר או להזין את הקוד. פתיחת הקישור מחוץ לאפליקציה נשארת בדפדפן.
3. בדקו ניתוק וחיבור מחדש. הקרב בשרת ממשיך בזמן השהיה ועלול להסתיים. אין שיתוף של אחסון מקומי עם הדפדפן.

קובצי web נארזים ישירות. היישום מגיש אותם מקומית תחת מקור HTTPS של האתר ומאפשר בקשות POST ל־/api/duel. אין גשר JavaScript מקורי. הרשאת INTERNET משמשת לחדרים. עדכון המשחק המקומי דורש בנייה חדשה.

## בנייה וחתימה

התקינו JDK 17, Gradle 8.13 ו־Android SDK 36. משורש המאגר הריצו עם Node 24

```
npm run build
npm test
gradle -p android :app:assembleDebug :app:bundleRelease
```

תוצרים תחת android/app/build/outputs. לייבוא עם wrapper ניתן להריץ `gradle -p android wrapper --gradle-version 8.13` ולפתוח את android ב־Android Studio שתומך ב־AGP 8.11.1.

Storm-unsigned-AAB מיועד לבדיקה ואינו ניתן להתקנה ישירה. לחתימה בנו מאותו קומיט מאומת ב־Android Studio דרך Build → Generate Signed Bundle / APK → Android App Bundle → app → release. ההורה בעל החשבון יבחר את מפתח ההעלאה שלו או ייצור מפתח ייעודי לאפליקציה חדשה, מחוץ למאגר, וישמור גיבוי מאובטח וסיסמאות בנפרד. אין למסור מפתחות או סיסמאות בצ׳אט או בקוד. ודאו חתימה עם `jarsigner -verify -verbose -certs file.aab`. לקובץ החתום יהיה גיבוב שונה. הגדילו versionCode בכל עדכון לחנות.

ה־CI בודק את המשחק, המניפסט, החתימות והתוכן הארוז. הוא אינו מריץ מכשיר ואינו מפרסם. לפני הפצה בדקו במכשירים, מלאו הצהרות פרטיות ובטיחות נתונים המתאימות גם לשרת החדרים, ובדקו את כללי החנות העדכניים. אין הבטחת אישור.

[תוכן מקומי](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content) · [חתימה](https://developer.android.com/studio/publish/app-signing) · [דרישות Play](https://support.google.com/googleplay/android-developer/answer/11926878)
