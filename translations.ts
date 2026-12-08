import { Language } from '../types/momo';

export interface TranslationDict {
  appName: string;
  tagline: string;
  navDashboard: string;
  navFood: string;
  navWeight: string;
  navExercise: string;
  navReports: string;
  navSettings: string;
  welcomeSubtitle: string;
  startJourney: string;
  continueDashboard: string;
  setupTitle: string;
  setupSubtitle: string;
  skipSetup: string;
  saveAndStart: string;
  nextStep: string;
  prevStep: string;
  dashboardGreeting: string;
  wellnessDisclaimer: string;
  quickActions: string;
  addFood: string;
  logWeight: string;
  logExercise: string;
  logBodyFat: string;
  currentWeight: string;
  targetWeight: string;
  remainingWeight: string;
  toLose: string;
  toGain: string;
  targetReached: string;
  notSet: string;
  bmiTitle: string;
  bmiScreeningNote: string;
  bmiUnderweight: string;
  bmiNormal: string;
  bmiOverweight: string;
  bmiObese: string;
  bodyFat: string;
  dailyCalorieGoal: string;
  caloriesConsumed: string;
  caloriesRemaining: string;
  caloriesOver: string;
  caloriesBurned: string;
  onTrack: string;
  nearGoal: string;
  overGoal: string;
  weightProgress: string;
  monthlyCalorieSummary: string;
  recentExercise: string;
  viewAll: string;
  today: string;
  yesterday: string;
  selectDate: string;
  prevDay: string;
  nextDay: string;
  dateLabel: string;
  noteLabel: string;
  optional: string;
  save: string;
  cancel: string;
  edit: string;
  delete: string;
  confirmDeleteTitle: string;
  confirmDeleteMessage: string;
  confirmDeleteBtn: string;
  deletedToast: string;
  undo: string;
  savedToast: string;
  updatedToast: string;
  // Food Tracker
  foodTrackerTitle: string;
  foodTrackerDesc: string;
  foodName: string;
  foodNamePlaceholder: string;
  caloriesLabel: string;
  kcalUnit: string;
  categoryLabel: string;
  allCategories: string;
  catBreakfast: string;
  catLunch: string;
  catDinner: string;
  catSnacks: string;
  catDrinks: string;
  catOthers: string;
  foodPhoto: string;
  uploadPhoto: string;
  changePhoto: string;
  removePhoto: string;
  photoCompressionNote: string;
  listView: string;
  galleryView: string;
  noFoodRecords: string;
  noFoodRecordsSub: string;
  searchFoodPlaceholder: string;
  itemsCount: string;
  // Weight & Body Fat
  weightTrackerTitle: string;
  weightTrackerDesc: string;
  weightLabel: string;
  bodyFatPctLabel: string;
  startingWeight: string;
  totalChange: string;
  progressToGoal: string;
  weightHistory: string;
  bodyFatHistory: string;
  allMonths: string;
  filterMonth: string;
  noWeightRecords: string;
  noWeightRecordsSub: string;
  noBodyFatRecords: string;
  // Exercise
  exerciseTrackerTitle: string;
  exerciseTrackerDesc: string;
  exerciseType: string;
  customExerciseName: string;
  durationMinutes: string;
  distanceLabel: string;
  estimatedCaloriesLabel: string;
  manualCaloriesOverride: string;
  estimatedBadge: string;
  manualBadge: string;
  defaultWeightEstimateNote: string;
  exWalking: string;
  exRunning: string;
  exCycling: string;
  exSwimming: string;
  exYoga: string;
  exStrength: string;
  exHiit: string;
  exDancing: string;
  exHiking: string;
  exOther: string;
  monthlyExerciseSummary: string;
  totalSessions: string;
  totalDuration: string;
  totalBurned: string;
  noExerciseRecords: string;
  noExerciseRecordsSub: string;
  exerciseSuggestionsTitle: string;
  exerciseSuggestionsDisclaimer: string;
  sugGentleWalkTitle: string;
  sugGentleWalkDesc: string;
  sugStretchYogaTitle: string;
  sugStretchYogaDesc: string;
  sugSteadyCardioTitle: string;
  sugSteadyCardioDesc: string;
  sugStrengthTitle: string;
  sugStrengthDesc: string;
  // Reports
  reportsTitle: string;
  reportsDesc: string;
  prevMonth: string;
  nextMonth: string;
  downloadPdf: string;
  generatingPdf: string;
  printReport: string;
  monthlyComparison: string;
  vsPreviousMonth: string;
  totalMonthlyIntake: string;
  dailyAverageIntake: string;
  weightChangeMonth: string;
  bmiHistoryTitle: string;
  dailyCalorieBreakdown: string;
  daysLogged: string;
  noDataForMonth: string;
  // Profile & Settings
  settingsTitle: string;
  settingsDesc: string;
  personalProfileSection: string;
  heightLabel: string;
  feetLabel: string;
  inchesLabel: string;
  ageLabel: string;
  genderLabel: string;
  genderFemale: string;
  genderMale: string;
  genderOther: string;
  genderPreferNot: string;
  preferencesSection: string;
  languageLabel: string;
  unitSystemLabel: string;
  unitMetric: string;
  unitImperial: string;
  textSizeLabel: string;
  textSmall: string;
  textMedium: string;
  textLarge: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  storageAndBackupSection: string;
  storageUsageTitle: string;
  localStorageUsed: string;
  photosStorageUsed: string;
  photosCountLabel: string;
  storageWarning: string;
  storageCritical: string;
  storageTips: string;
  privacyNoticeTitle: string;
  privacyNoticeBody: string;
  exportData: string;
  exportJsonBackup: string;
  exportExcel: string;
  exportCsv: string;
  importJsonBackup: string;
  importModalTitle: string;
  importBackupSummary: string;
  importBackupRecommendation: string;
  downloadCurrentFirst: string;
  importModeReplace: string;
  importModeReplaceDesc: string;
  importModeMerge: string;
  importModeMergeDesc: string;
  confirmImportBtn: string;
  importSuccessToast: string;
  importErrorInvalid: string;
  dangerZoneTitle: string;
  resetAllDataBtn: string;
  resetConfirm1Title: string;
  resetConfirm1Body: string;
  resetConfirm2Title: string;
  resetConfirm2Body: string;
  resetFinalBtn: string;
  resetDoneToast: string;
  // PWA & Offline & Integrity
  installApp: string;
  installIosBtn: string;
  installIosTitle: string;
  installIosStep1: string;
  installIosStep2: string;
  close: string;
  offlineBanner: string;
  dataRecoveredNotice: string;
  dataRepairedNotice: string;
  migrationNoticeTitle: string;
  migrationNoticeBody: string;
  dismiss: string;
  // Bunny messages
  bunnyMsgGoalReached: string;
  bunnyMsgGreatProgress: string;
  bunnyMsgCalorieBalanced: string;
  bunnyMsgCalorieOver: string;
  bunnyMsgWelcome: string;
  bunnyMsgLogged: string;
  // Validation Errors
  errRequiredWeight: string;
  errInvalidNumber: string;
  errWeightRange: string;
  errRequiredHeight: string;
  errHeightRange: string;
  errHeightImperialInvalid: string;
  errBodyFatEmpty: string;
  errBodyFatRange: string;
  errRequiredAge: string;
  errAgeRange: string;
  errRequiredCalorieGoal: string;
  errCalorieGoalRange: string;
  errRequiredFoodName: string;
  errRequiredFoodCalories: string;
  errFoodCaloriesPositive: string;
  errFoodCaloriesMax: string;
  errRequiredDuration: string;
  errDurationRange: string;
  errRequiredBurnedCalories: string;
  errBurnedCaloriesRange: string;
  errInvalidDate: string;
  errImageLoad: string;
  errStorageFull: string;
  chartSummaryWeight: string;
  chartSummaryCalories: string;
  pdfReportTitle: string;
  pdfGeneratedOn: string;
  pdfProfileSummary: string;
  pdfWeightSection: string;
  pdfBmiBodyFatSection: string;
  pdfFoodSummarySection: string;
  pdfExerciseSection: string;
}

const en: TranslationDict = {
  appName: 'Momo Weight',
  tagline: 'Gentle daily weight & wellness tracking on your device',
  navDashboard: 'Home Dashboard',
  navFood: 'Food Tracker',
  navWeight: 'Weight Tracker',
  navExercise: 'Exercise Tracker',
  navReports: 'Monthly Reports',
  navSettings: 'Profile Settings',
  welcomeSubtitle: 'Your personal, privacy-first companion for weight, meals, BMI, and movement.',
  startJourney: 'Start',
  continueDashboard: 'Go to Dashboard',
  setupTitle: 'Quick Profile Setup',
  setupSubtitle: 'Enter your starting numbers or skip and fill them in anytime later.',
  skipSetup: 'Skip for Now',
  saveAndStart: 'Save & Continue',
  nextStep: 'Next',
  prevStep: 'Back',
  dashboardGreeting: "Hello! Ready for today's healthy journey? 🐰",
  wellnessDisclaimer: 'Personal tracking and wellness tool only — not a medical diagnosis.',
  quickActions: 'Quick Actions',
  addFood: 'Add Food',
  logWeight: 'Log Weight',
  logExercise: 'Log Exercise',
  logBodyFat: 'Log Body Fat',
  currentWeight: 'Current Weight',
  targetWeight: 'Target Weight',
  remainingWeight: 'Remaining Weight',
  toLose: 'to lose',
  toGain: 'to gain',
  targetReached: 'Target Reached',
  notSet: 'Not set',
  bmiTitle: 'BMI',
  bmiScreeningNote: 'BMI is a screening measurement, not a medical diagnosis.',
  bmiUnderweight: 'Underweight',
  bmiNormal: 'Normal Weight',
  bmiOverweight: 'Overweight',
  bmiObese: 'Obese',
  bodyFat: 'Body Fat %',
  dailyCalorieGoal: 'Daily Calorie Goal',
  caloriesConsumed: 'Calories Consumed',
  caloriesRemaining: 'Remaining Calories',
  caloriesOver: 'Over Daily Goal',
  caloriesBurned: 'Calories Burned',
  onTrack: 'On Track',
  nearGoal: 'Near Limit',
  overGoal: 'Over Goal',
  weightProgress: 'Weight Progress',
  monthlyCalorieSummary: 'Monthly Calorie Summary',
  recentExercise: 'Recent Exercise',
  viewAll: 'View All',
  today: 'Today',
  yesterday: 'Yesterday',
  selectDate: 'Select Date',
  prevDay: 'Previous Day',
  nextDay: 'Next Day',
  dateLabel: 'Date (DD/MM/YYYY)',
  noteLabel: 'Note',
  optional: 'Optional',
  save: 'Save',
  cancel: 'Cancel',
  edit: 'Edit',
  delete: 'Delete',
  confirmDeleteTitle: 'Confirm Deletion',
  confirmDeleteMessage: 'Are you sure you want to delete this record? You can undo right after deleting.',
  confirmDeleteBtn: 'Delete Record',
  deletedToast: 'Record deleted.',
  undo: 'Undo',
  savedToast: 'Saved locally on your device.',
  updatedToast: 'Record updated.',
  foodTrackerTitle: 'Food Tracker',
  foodTrackerDesc: 'Log meals with optional photos and track daily calories.',
  foodName: 'Food Name',
  foodNamePlaceholder: 'e.g. Oatmeal with berries',
  caloriesLabel: 'Calories',
  kcalUnit: 'kcal',
  categoryLabel: 'Category',
  allCategories: 'All Categories',
  catBreakfast: 'Breakfast',
  catLunch: 'Lunch',
  catDinner: 'Dinner',
  catSnacks: 'Snacks',
  catDrinks: 'Drinks',
  catOthers: 'Others',
  foodPhoto: 'Food Picture',
  uploadPhoto: 'Upload Picture',
  changePhoto: 'Change Picture',
  removePhoto: 'Remove Picture',
  photoCompressionNote: 'Images are compressed automatically and saved locally in IndexedDB.',
  listView: 'List View',
  galleryView: 'Picture Gallery',
  noFoodRecords: 'No food logged for this date',
  noFoodRecordsSub: 'Add your first meal or snack to track today’s calories.',
  searchFoodPlaceholder: 'Search food name...',
  itemsCount: 'items',
  weightTrackerTitle: 'Weight & Body Fat Tracker',
  weightTrackerDesc: 'Track body weight, BMI trends, and body fat percentage over time.',
  weightLabel: 'Weight',
  bodyFatPctLabel: 'Body Fat (%)',
  startingWeight: 'Starting Weight',
  totalChange: 'Total Change',
  progressToGoal: 'Progress to Target',
  weightHistory: 'Weight History',
  bodyFatHistory: 'Body Fat History',
  allMonths: 'All Months',
  filterMonth: 'Filter by Month',
  noWeightRecords: 'No weight entries yet',
  noWeightRecordsSub: 'Log your current weight to start seeing your progress chart.',
  noBodyFatRecords: 'No body fat records yet',
  exerciseTrackerTitle: 'Exercise Tracker',
  exerciseTrackerDesc: 'Log activities, duration, and estimated or manual calories burned.',
  exerciseType: 'Exercise Type',
  customExerciseName: 'Activity Name',
  durationMinutes: 'Duration (minutes)',
  distanceLabel: 'Distance',
  estimatedCaloriesLabel: 'Calories Burned',
  manualCaloriesOverride: 'Override estimated calories manually',
  estimatedBadge: 'Estimated',
  manualBadge: 'Manual',
  defaultWeightEstimateNote: 'Using 65 kg reference weight for estimate. Set your weight in Profile for personalized estimates.',
  exWalking: 'Walking',
  exRunning: 'Running',
  exCycling: 'Cycling',
  exSwimming: 'Swimming',
  exYoga: 'Yoga / Stretching',
  exStrength: 'Strength Training',
  exHiit: 'HIIT / Aerobics',
  exDancing: 'Dancing',
  exHiking: 'Hiking',
  exOther: 'Other Activity',
  monthlyExerciseSummary: 'Monthly Exercise Summary',
  totalSessions: 'Sessions',
  totalDuration: 'Total Duration',
  totalBurned: 'Calories Burned',
  noExerciseRecords: 'No exercise logged for this period',
  noExerciseRecordsSub: 'Every bit of movement counts. Log a walk, stretch, or workout!',
  exerciseSuggestionsTitle: 'General Wellness Activity Ideas',
  exerciseSuggestionsDisclaimer: 'General wellness suggestions only — not medical advice or prescriptions. Listen to your body.',
  sugGentleWalkTitle: 'Brisk Daily Walk (20–30 min)',
  sugGentleWalkDesc: 'Gentle, low-impact movement that supports daily energy and steady mood.',
  sugStretchYogaTitle: 'Morning Mobility & Yoga (15–20 min)',
  sugStretchYogaDesc: 'Helps ease stiffness, improve posture, and encourage calm breathing.',
  sugSteadyCardioTitle: 'Cycling or Swimming (30 min)',
  sugSteadyCardioDesc: 'Joint-friendly rhythmic activity for building comfortable endurance.',
  sugStrengthTitle: 'Light Bodyweight Strength (20 min)',
  sugStrengthDesc: 'Simple squats, wall push-ups, or resistance bands twice a week.',
  reportsTitle: 'Monthly Reports',
  reportsDesc: 'Review monthly weight, BMI, body fat, calories, and exercise summaries.',
  prevMonth: 'Previous Month',
  nextMonth: 'Next Month',
  downloadPdf: 'Download PDF',
  generatingPdf: 'Generating PDF...',
  printReport: 'Print Report',
  monthlyComparison: 'Monthly Progress Comparison',
  vsPreviousMonth: 'vs. previous month',
  totalMonthlyIntake: 'Total Monthly Intake',
  dailyAverageIntake: 'Daily Average',
  weightChangeMonth: 'Monthly Weight Change',
  bmiHistoryTitle: 'BMI History',
  dailyCalorieBreakdown: 'Daily Food Calorie Summary',
  daysLogged: 'Days Logged',
  noDataForMonth: 'No records found for this month yet.',
  settingsTitle: 'Profile & Settings',
  settingsDesc: 'Manage your body metrics, preferences, local storage, and backups.',
  personalProfileSection: 'Personal Profile',
  heightLabel: 'Height',
  feetLabel: 'Feet',
  inchesLabel: 'Inches',
  ageLabel: 'Age',
  genderLabel: 'Gender',
  genderFemale: 'Female',
  genderMale: 'Male',
  genderOther: 'Other',
  genderPreferNot: 'Prefer not to say',
  preferencesSection: 'Display & Unit Preferences',
  languageLabel: 'Language',
  unitSystemLabel: 'Measurement Units',
  unitMetric: 'Metric (kg, cm, km)',
  unitImperial: 'Imperial (lbs, ft/in, mi)',
  textSizeLabel: 'Text Size',
  textSmall: 'Small',
  textMedium: 'Medium',
  textLarge: 'Large',
  themeLabel: 'Appearance Theme',
  themeLight: 'Light Mode',
  themeDark: 'Dark Mode',
  storageAndBackupSection: 'Device Storage & Backups',
  storageUsageTitle: 'Local Storage Usage',
  localStorageUsed: 'Records Data (localStorage)',
  photosStorageUsed: 'Food Pictures (IndexedDB)',
  photosCountLabel: 'Stored Photos',
  storageWarning: 'Browser storage is getting full. Consider exporting a JSON backup and removing older food photos.',
  storageCritical: 'Browser storage is nearly full! Export a backup right away and remove large or old photos to prevent save errors.',
  storageTips: 'Tip: Pictures are compressed automatically, and deleting a food entry removes its stored picture immediately.',
  privacyNoticeTitle: 'Local Device Storage Notice',
  privacyNoticeBody: 'All records and photos stay privately inside this browser on your device. Clearing browser data or switching devices will erase local records — please export a JSON backup regularly.',
  exportData: 'Export Data',
  exportJsonBackup: 'Export JSON Backup (with Photos)',
  exportExcel: 'Export Excel (.xlsx)',
  exportCsv: 'Export CSV',
  importJsonBackup: 'Import JSON Backup',
  importModalTitle: 'Import JSON Backup',
  importBackupSummary: 'Backup Contents',
  importBackupRecommendation: 'We strongly recommend exporting a backup of your current data before importing.',
  downloadCurrentFirst: 'Download Current Backup First',
  importModeReplace: 'Replace Existing Records',
  importModeReplaceDesc: 'Clears current device data and replaces it with the imported backup.',
  importModeMerge: 'Merge with Existing Records',
  importModeMergeDesc: 'Keeps current records and adds non-duplicate entries from the backup.',
  confirmImportBtn: 'Confirm Import',
  importSuccessToast: 'Backup imported successfully!',
  importErrorInvalid: 'Invalid backup file. Please choose a valid Momo Weight JSON backup.',
  dangerZoneTitle: 'Reset Application Data',
  resetAllDataBtn: 'Reset All Data',
  resetConfirm1Title: 'Reset All Momo Weight Data?',
  resetConfirm1Body: 'This will permanently delete all weight, body fat, food, photo, exercise, and profile records on this device.',
  resetConfirm2Title: 'Final Confirmation Required',
  resetConfirm2Body: 'This action cannot be undone unless you exported a backup file. Proceed with complete reset?',
  resetFinalBtn: 'Yes, Erase Everything',
  resetDoneToast: 'All application data has been reset.',
  installApp: 'Install App',
  installIosBtn: 'Install on iOS',
  installIosTitle: 'Install Momo Weight on iPhone / iPad',
  installIosStep1: '1. Tap the Share button in Safari.',
  installIosStep2: '2. Scroll down and tap "Add to Home Screen".',
  close: 'Close',
  offlineBanner: 'Offline Mode — All changes are saved locally on your device.',
  dataRecoveredNotice: 'Integrity check recovered your latest clean snapshot automatically.',
  dataRepairedNotice: 'Some invalid entries were safely cleaned up on startup.',
  migrationNoticeTitle: 'Momo Weight Data Updated',
  migrationNoticeBody: 'Your records were automatically upgraded to the latest format with all history preserved. Exporting a periodic backup is recommended.',
  dismiss: 'Dismiss',
  bunnyMsgGoalReached: 'Amazing work! You reached your target weight! Let’s keep up steady healthy habits!',
  bunnyMsgGreatProgress: 'Hop by hop, you are making wonderful progress toward your target!',
  bunnyMsgCalorieBalanced: 'Great balance today! Keep hydrating and nourishing yourself kindly.',
  bunnyMsgCalorieOver: 'Above your daily calorie goal today — tomorrow is a fresh start, no stress!',
  bunnyMsgWelcome: 'Every small check-in helps you understand your body better. You’ve got this!',
  bunnyMsgLogged: 'Nice check-in! Momo saved your entry safely on your device.',
  errRequiredWeight: 'Please enter a weight value.',
  errInvalidNumber: 'Please enter a valid number.',
  errWeightRange: 'Weight must be between 20 and 350 kg (44–770 lbs).',
  errRequiredHeight: 'Please enter your height.',
  errHeightRange: 'Height must be between 80 and 260 cm (2 ft 8 in – 8 ft 6 in).',
  errHeightImperialInvalid: 'Inches must be between 0 and 11.9.',
  errBodyFatEmpty: 'Please enter a body fat percentage.',
  errBodyFatRange: 'Body fat percentage must be between 0 and 100.',
  errRequiredAge: 'Please enter your age.',
  errAgeRange: 'Age must be a whole number between 10 and 120.',
  errRequiredCalorieGoal: 'Please enter a daily calorie goal.',
  errCalorieGoalRange: 'Daily calorie goal must be between 500 and 10,000 kcal.',
  errRequiredFoodName: 'Please enter a food name.',
  errRequiredFoodCalories: 'Please enter food calories.',
  errFoodCaloriesPositive: 'Food calories must be greater than zero.',
  errFoodCaloriesMax: 'Calories seem too high (max 20,000 kcal per entry).',
  errRequiredDuration: 'Please enter exercise duration in minutes.',
  errDurationRange: 'Duration must be between 1 and 1,440 minutes.',
  errRequiredBurnedCalories: 'Please enter calories burned.',
  errBurnedCaloriesRange: 'Calories burned must be between 0 and 15,000 kcal.',
  errInvalidDate: 'Please select a valid calendar date.',
  errImageLoad: 'Could not process this image. Try a JPG, PNG, or WebP picture.',
  errStorageFull: 'Local storage is full! Please export a backup and remove old photos.',
  chartSummaryWeight: 'Line chart showing recorded body weight over time.',
  chartSummaryCalories: 'Bar chart showing daily calorie intake against your daily goal.',
  pdfReportTitle: 'Momo Weight — Monthly Progress Report',
  pdfGeneratedOn: 'Generated on',
  pdfProfileSummary: 'Profile & Monthly Overview',
  pdfWeightSection: 'Weight Records',
  pdfBmiBodyFatSection: 'BMI & Body Fat History',
  pdfFoodSummarySection: 'Daily Calorie Summaries',
  pdfExerciseSection: 'Exercise Activities',
};

const zhCN: TranslationDict = {
  appName: 'Momo Weight',
  tagline: '本地隐私优先的贴心体重与健康管理伙伴',
  navDashboard: '首页仪表盘',
  navFood: '饮食记录',
  navWeight: '体重追踪',
  navExercise: '运动记录',
  navReports: '月度报告',
  navSettings: '个人设置',
  welcomeSubtitle: '您的贴身健康伙伴，在本机安全管理体重、饮食、BMI 与日常运动。',
  startJourney: '开始使用',
  continueDashboard: '进入仪表盘',
  setupTitle: '快速档案设置',
  setupSubtitle: '填写初始身体数据，或先跳过并在之后随时补充。',
  skipSetup: '暂时跳过',
  saveAndStart: '保存并开始',
  nextStep: '下一步',
  prevStep: '上一步',
  dashboardGreeting: '你好！准备好开启今天的健康之旅了吗？🐰',
  wellnessDisclaimer: '本应用仅用于个人健康记录，不构成医疗诊断。',
  quickActions: '快捷操作',
  addFood: '记录饮食',
  logWeight: '记录体重',
  logExercise: '记录运动',
  logBodyFat: '记录体脂',
  currentWeight: '当前体重',
  targetWeight: '目标体重',
  remainingWeight: '距离目标',
  toLose: '待减',
  toGain: '待增',
  targetReached: '已达成目标',
  notSet: '未设置',
  bmiTitle: 'BMI 指数',
  bmiScreeningNote: 'BMI 仅为体格筛查指标，并非医疗诊断。',
  bmiUnderweight: '偏轻',
  bmiNormal: '正常范围',
  bmiOverweight: '偏重',
  bmiObese: '肥胖',
  bodyFat: '体脂率',
  dailyCalorieGoal: '每日热量目标',
  caloriesConsumed: '已摄入热量',
  caloriesRemaining: '剩余热量',
  caloriesOver: '超出每日目标',
  caloriesBurned: '运动消耗',
  onTrack: '控制良好',
  nearGoal: '接近上限',
  overGoal: '已超目标',
  weightProgress: '体重变化趋势',
  monthlyCalorieSummary: '本月热量概览',
  recentExercise: '近期运动',
  viewAll: '查看全部',
  today: '今天',
  yesterday: '昨天',
  selectDate: '选择日期',
  prevDay: '前一天',
  nextDay: '后一天',
  dateLabel: '日期 (DD/MM/YYYY)',
  noteLabel: '备注',
  optional: '可选',
  save: '保存',
  cancel: '取消',
  edit: '编辑',
  delete: '删除',
  confirmDeleteTitle: '确认删除',
  confirmDeleteMessage: '确定要删除这条记录吗？删除后可立即点击撤销恢复。',
  confirmDeleteBtn: '确认删除',
  deletedToast: '记录已删除。',
  undo: '撤销',
  savedToast: '已自动保存到本地设备。',
  updatedToast: '记录已更新。',
  foodTrackerTitle: '饮食记录',
  foodTrackerDesc: '记录每日三餐与加餐热量，支持上传食物照片。',
  foodName: '食物名称',
  foodNamePlaceholder: '例如：燕麦牛奶蓝莓碗',
  caloriesLabel: '热量',
  kcalUnit: '千卡',
  categoryLabel: '餐别分类',
  allCategories: '全部分类',
  catBreakfast: '早餐',
  catLunch: '午餐',
  catDinner: '晚餐',
  catSnacks: '零食',
  catDrinks: '饮品',
  catOthers: '其他',
  foodPhoto: '食物照片',
  uploadPhoto: '上传照片',
  changePhoto: '更换照片',
  removePhoto: '移除照片',
  photoCompressionNote: '照片将自动压缩并保存在本地 IndexedDB 中。',
  listView: '列表视图',
  galleryView: '照片墙视图',
  noFoodRecords: '该日期暂无饮食记录',
  noFoodRecordsSub: '添加一顿餐食，开始追踪今日热量摄入吧。',
  searchFoodPlaceholder: '搜索食物名称...',
  itemsCount: '项',
  weightTrackerTitle: '体重与体脂追踪',
  weightTrackerDesc: '记录体重变化、自动计算 BMI 与体脂率历史。',
  weightLabel: '体重',
  bodyFatPctLabel: '体脂率 (%)',
  startingWeight: '初始体重',
  totalChange: '累计变化',
  progressToGoal: '目标达成度',
  weightHistory: '体重历史记录',
  bodyFatHistory: '体脂率历史记录',
  allMonths: '全部月份',
  filterMonth: '按月筛选',
  noWeightRecords: '暂无体重记录',
  noWeightRecordsSub: '记录第一次体重后，这里将显示体重变化曲线。',
  noBodyFatRecords: '暂无体脂率记录',
  exerciseTrackerTitle: '运动记录',
  exerciseTrackerDesc: '记录运动类型、时长，查看估算消耗或手动输入消耗热量。',
  exerciseType: '运动类型',
  customExerciseName: '运动名称',
  durationMinutes: '运动时长（分钟）',
  distanceLabel: '运动距离',
  estimatedCaloriesLabel: '消耗热量',
  manualCaloriesOverride: '手动修改估算热量',
  estimatedBadge: '估算值',
  manualBadge: '手动输入',
  defaultWeightEstimateNote: '当前按参考体重 65 kg 估算；完善个人体重后估算更精准。',
  exWalking: '步行',
  exRunning: '跑步',
  exCycling: '骑行',
  exSwimming: '游泳',
  exYoga: '瑜伽 / 拉伸',
  exStrength: '力量训练',
  exHiit: '高强度间歇 / 有氧操',
  exDancing: '舞蹈',
  exHiking: '徒步登山',
  exOther: '其他运动',
  monthlyExerciseSummary: '本月运动统计',
  totalSessions: '运动次数',
  totalDuration: '总时长',
  totalBurned: '累计消耗',
  noExerciseRecords: '该时段暂无运动记录',
  noExerciseRecordsSub: '每一次舒展和散步都算数，试着记录今天的活动吧！',
  exerciseSuggestionsTitle: '日常健康活动建议',
  exerciseSuggestionsDisclaimer: '以下仅为一般健康生活方式建议，并非医疗处方，请量力而行。',
  sugGentleWalkTitle: '每日轻快步行（20–30 分钟）',
  sugGentleWalkDesc: '温和低冲击的日常活动，有助于提升精神与维持精力。',
  sugStretchYogaTitle: '晨间舒展与瑜伽（15–20 分钟）',
  sugStretchYogaDesc: '缓解久坐僵硬，改善体态并帮助放松呼吸。',
  sugSteadyCardioTitle: '骑行或游泳（30 分钟）',
  sugSteadyCardioDesc: '对关节友好的有氧活动，循序渐进提升耐力。',
  sugStrengthTitle: '轻度自重力量训练（20 分钟）',
  sugStrengthDesc: '每周两次深蹲、靠墙俯卧撑或弹力带训练，维持肌肉活力。',
  reportsTitle: '月度健康报告',
  reportsDesc: '按月查看体重、BMI、体脂、饮食摄入与运动消耗统计。',
  prevMonth: '上个月',
  nextMonth: '下个月',
  downloadPdf: '下载 PDF 报告',
  generatingPdf: '正在生成 PDF...',
  printReport: '打印报告',
  monthlyComparison: '月度对比',
  vsPreviousMonth: '较上月',
  totalMonthlyIntake: '本月总摄入',
  dailyAverageIntake: '日均摄入',
  weightChangeMonth: '本月体重变化',
  bmiHistoryTitle: 'BMI 历史记录',
  dailyCalorieBreakdown: '每日饮食热量汇总',
  daysLogged: '记录天数',
  noDataForMonth: '该月份暂无记录数据。',
  settingsTitle: '个人档案与设置',
  settingsDesc: '管理身体指标、显示偏好、本机存储空间与数据备份。',
  personalProfileSection: '个人资料',
  heightLabel: '身高',
  feetLabel: '英尺',
  inchesLabel: '英寸',
  ageLabel: '年龄',
  genderLabel: '性别',
  genderFemale: '女',
  genderMale: '男',
  genderOther: '其他',
  genderPreferNot: '不便透露',
  preferencesSection: '显示与单位偏好',
  languageLabel: '界面语言',
  unitSystemLabel: '计量单位',
  unitMetric: '公制 (kg, cm, km)',
  unitImperial: '英制 (lbs, ft/in, mi)',
  textSizeLabel: '文字大小',
  textSmall: '小号',
  textMedium: '标准',
  textLarge: '大号',
  themeLabel: '外观主题',
  themeLight: '浅色模式',
  themeDark: '深色模式',
  storageAndBackupSection: '设备存储与备份恢复',
  storageUsageTitle: '本地存储占用',
  localStorageUsed: '记录数据 (localStorage)',
  photosStorageUsed: '食物照片 (IndexedDB)',
  photosCountLabel: '已存照片',
  storageWarning: '浏览器本地存储空间占用较高，建议导出 JSON 备份并清理早期食物照片。',
  storageCritical: '本地存储空间即将用尽！请立即导出完整备份，并删除部分旧照片以免影响保存。',
  storageTips: '提示：照片已自动压缩；删除饮食记录时，对应的照片也会从设备中一并移除。',
  privacyNoticeTitle: '本地隐私与备份说明',
  privacyNoticeBody: '所有健康数据与照片仅保存在当前浏览器与设备中，不会上传云端。清除浏览器缓存或更换设备将导致记录丢失，请定期导出 JSON 备份。',
  exportData: '导出数据',
  exportJsonBackup: '导出 JSON 完整备份（含照片）',
  exportExcel: '导出 Excel (.xlsx)',
  exportCsv: '导出 CSV',
  importJsonBackup: '导入 JSON 备份',
  importModalTitle: '导入 JSON 备份',
  importBackupSummary: '备份文件内容',
  importBackupRecommendation: '强烈建议在导入前先导出当前设备数据作为备份。',
  downloadCurrentFirst: '先下载当前数据备份',
  importModeReplace: '覆盖现有记录',
  importModeReplaceDesc: '清空当前设备数据，并完全替换为备份中的内容。',
  importModeMerge: '与现有记录合并',
  importModeMergeDesc: '保留现有记录，并自动跳过重复项后添加备份中的新记录。',
  confirmImportBtn: '确认导入',
  importSuccessToast: '备份导入成功！',
  importErrorInvalid: '备份文件格式无效，请选择有效的 Momo Weight JSON 备份文件。',
  dangerZoneTitle: '重置所有应用数据',
  resetAllDataBtn: '重置全部数据',
  resetConfirm1Title: '确定要重置所有数据吗？',
  resetConfirm1Body: '此操作将永久删除本机上的所有体重、体脂、饮食、照片、运动和个人档案记录。',
  resetConfirm2Title: '最后一次确认',
  resetConfirm2Body: '除非您已提前导出备份，否则数据将无法恢复。确定要全部清空吗？',
  resetFinalBtn: '确认全部清空',
  resetDoneToast: '所有应用数据已重置。',
  installApp: '安装应用',
  installIosBtn: '在 iOS 上安装',
  installIosTitle: '将 Momo Weight 添加到主屏幕',
  installIosStep1: '1. 点击 Safari 底部或顶部的“分享”按钮。',
  installIosStep2: '2. 向下滚动并轻点“添加到主屏幕”。',
  close: '关闭',
  offlineBanner: '离线模式 — 所有新增与修改均保存在本地设备中。',
  dataRecoveredNotice: '启动完整性检查已自动从最近的安全快照恢复数据。',
  dataRepairedNotice: '启动时检测到部分异常字段，已自动安全修复。',
  migrationNoticeTitle: '数据结构已更新',
  migrationNoticeBody: '您的本地记录已自动升级至最新版本，所有历史记录已完整保留，建议定期导出备份。',
  dismiss: '知道了',
  bunnyMsgGoalReached: '太棒了！你已经达成目标体重！继续保持健康的生活节奏吧！',
  bunnyMsgGreatProgress: '一步一脚印，你正稳步向目标迈进！',
  bunnyMsgCalorieBalanced: '今天的热量控制很均衡，记得多喝水哦！',
  bunnyMsgCalorieOver: '今天热量稍微超出目标没关系，明天又是全新的一天！',
  bunnyMsgWelcome: '每一次温柔的记录，都是更了解自己的一小步。加油！',
  bunnyMsgLogged: '记录成功！Momo 已经帮你安全保存在本地设备中。',
  errRequiredWeight: '请输入体重数值。',
  errInvalidNumber: '请输入有效的数字。',
  errWeightRange: '体重需在 20 至 350 kg（44–770 lbs）之间。',
  errRequiredHeight: '请输入身高数值。',
  errHeightRange: '身高需在 80 至 260 cm 之间。',
  errHeightImperialInvalid: '英寸数值需在 0 至 11.9 之间。',
  errBodyFatEmpty: '请输入体脂率百分比。',
  errBodyFatRange: '体脂率必须在 0 至 100 之间。',
  errRequiredAge: '请输入年龄。',
  errAgeRange: '年龄需为 10 至 120 之间的整数。',
  errRequiredCalorieGoal: '请输入每日热量目标。',
  errCalorieGoalRange: '每日热量目标需在 500 至 10,000 千卡之间。',
  errRequiredFoodName: '请输入食物名称。',
  errRequiredFoodCalories: '请输入食物热量。',
  errFoodCaloriesPositive: '食物热量必须大于 0。',
  errFoodCaloriesMax: '单条热量数值过大（上限 20,000 千卡）。',
  errRequiredDuration: '请输入运动时长（分钟）。',
  errDurationRange: '运动时长需在 1 至 1,440 分钟之间。',
  errRequiredBurnedCalories: '请输入消耗热量。',
  errBurnedCaloriesRange: '消耗热量需在 0 至 15,000 千卡之间。',
  errInvalidDate: '请选择有效的日历日期。',
  errImageLoad: '无法处理该图片，请尝试 JPG、PNG 或 WebP 格式。',
  errStorageFull: '本地存储空间已满，请先导出备份并删除部分旧照片。',
  chartSummaryWeight: '展示体重随时间变化的折线图。',
  chartSummaryCalories: '展示每日饮食热量摄入与每日目标对比的柱状图。',
  pdfReportTitle: 'Momo Weight — 月度健康进展报告',
  pdfGeneratedOn: '生成日期',
  pdfProfileSummary: '个人档案与本月概览',
  pdfWeightSection: '体重记录明细',
  pdfBmiBodyFatSection: 'BMI 与体脂率记录',
  pdfFoodSummarySection: '每日饮食热量汇总',
  pdfExerciseSection: '运动记录明细',
};

const zhTW: TranslationDict = {
  appName: 'Momo Weight',
  tagline: '重視本機隱私的貼心體重與健康管理夥伴',
  navDashboard: '首頁儀表板',
  navFood: '飲食紀錄',
  navWeight: '體重追蹤',
  navExercise: '運動紀錄',
  navReports: '月度報告',
  navSettings: '個人設定',
  welcomeSubtitle: '您的貼身健康夥伴，在本機安全管理體重、飲食、BMI 與日常運動。',
  startJourney: '開始使用',
  continueDashboard: '前往儀表板',
  setupTitle: '快速檔案設定',
  setupSubtitle: '填寫初始身體數據，或先跳過並在之後隨時補充。',
  skipSetup: '暫時跳過',
  saveAndStart: '儲存並開始',
  nextStep: '下一步',
  prevStep: '上一步',
  dashboardGreeting: '你好！準備好開啟今天的健康之旅了嗎？🐰',
  wellnessDisclaimer: '本應用僅供個人健康追蹤使用，非醫療診斷工具。',
  quickActions: '快捷操作',
  addFood: '新增飲食',
  logWeight: '記錄體重',
  logExercise: '記錄運動',
  logBodyFat: '記錄體脂',
  currentWeight: '目前體重',
  targetWeight: '目標體重',
  remainingWeight: '距離目標',
  toLose: '待減',
  toGain: '待增',
  targetReached: '已達成目標',
  notSet: '尚未設定',
  bmiTitle: 'BMI 指數',
  bmiScreeningNote: 'BMI 僅為體格篩檢指標，並非醫療診斷。',
  bmiUnderweight: '過輕',
  bmiNormal: '正常範圍',
  bmiOverweight: '過重',
  bmiObese: '肥胖',
  bodyFat: '體脂率',
  dailyCalorieGoal: '每日熱量目標',
  caloriesConsumed: '已攝取熱量',
  caloriesRemaining: '剩餘熱量',
  caloriesOver: '超出每日目標',
  caloriesBurned: '運動消耗',
  onTrack: '控制良好',
  nearGoal: '接近上限',
  overGoal: '已超目標',
  weightProgress: '體重變化趨勢',
  monthlyCalorieSummary: '本月熱量總覽',
  recentExercise: '近期運動',
  viewAll: '查看全部',
  today: '今天',
  yesterday: '昨天',
  selectDate: '選擇日期',
  prevDay: '前一天',
  nextDay: '後一天',
  dateLabel: '日期 (DD/MM/YYYY)',
  noteLabel: '備註',
  optional: '選填',
  save: '儲存',
  cancel: '取消',
  edit: '編輯',
  delete: '刪除',
  confirmDeleteTitle: '確認刪除',
  confirmDeleteMessage: '確定要刪除這筆紀錄嗎？刪除後可立即點擊復原。',
  confirmDeleteBtn: '確認刪除',
  deletedToast: '紀錄已刪除。',
  undo: '復原',
  savedToast: '已自動儲存至本機裝置。',
  updatedToast: '紀錄已更新。',
  foodTrackerTitle: '飲食紀錄',
  foodTrackerDesc: '記錄每日餐點與熱量，支援上傳食物照片。',
  foodName: '食物名稱',
  foodNamePlaceholder: '例如：燕麥鮮奶藍莓碗',
  caloriesLabel: '熱量',
  kcalUnit: '大卡',
  categoryLabel: '餐別分類',
  allCategories: '全部分類',
  catBreakfast: '早餐',
  catLunch: '午餐',
  catDinner: '晚餐',
  catSnacks: '點心',
  catDrinks: '飲品',
  catOthers: '其他',
  foodPhoto: '食物照片',
  uploadPhoto: '上傳照片',
  changePhoto: '更換照片',
  removePhoto: '移除照片',
  photoCompressionNote: '照片將自動壓縮並儲存在本機 IndexedDB 中。',
  listView: '列表檢視',
  galleryView: '照片牆檢視',
  noFoodRecords: '該日期尚無飲食紀錄',
  noFoodRecordsSub: '新增一筆餐點紀錄，開始追蹤今日熱量攝取吧。',
  searchFoodPlaceholder: '搜尋食物名稱...',
  itemsCount: '筆',
  weightTrackerTitle: '體重與體脂追蹤',
  weightTrackerDesc: '記錄體重變化、自動計算 BMI 與體脂率歷史。',
  weightLabel: '體重',
  bodyFatPctLabel: '體脂率 (%)',
  startingWeight: '初始體重',
  totalChange: '累計變化',
  progressToGoal: '目標達成度',
  weightHistory: '體重歷史紀錄',
  bodyFatHistory: '體脂率歷史紀錄',
  allMonths: '全部月份',
  filterMonth: '依月份篩選',
  noWeightRecords: '尚無體重紀錄',
  noWeightRecordsSub: '記錄第一筆體重後，這裡將顯示體重變化曲線。',
  noBodyFatRecords: '尚無體脂率紀錄',
  exerciseTrackerTitle: '運動紀錄',
  exerciseTrackerDesc: '記錄運動類型、時長，查看估算消耗或手動輸入消耗熱量。',
  exerciseType: '運動類型',
  customExerciseName: '運動名稱',
  durationMinutes: '運動時長（分鐘）',
  distanceLabel: '運動距離',
  estimatedCaloriesLabel: '消耗熱量',
  manualCaloriesOverride: '手動調整估算熱量',
  estimatedBadge: '估算值',
  manualBadge: '手動輸入',
  defaultWeightEstimateNote: '目前依參考體重 65 kg 估算；設定個人體重後估算會更準確。',
  exWalking: '步行',
  exRunning: '跑步',
  exCycling: '騎自行車',
  exSwimming: '游泳',
  exYoga: '瑜伽 / 伸展',
  exStrength: '肌力訓練',
  exHiit: '高強度間歇 / 有氧操',
  exDancing: '舞蹈',
  exHiking: '健行登山',
  exOther: '其他運動',
  monthlyExerciseSummary: '本月運動統計',
  totalSessions: '運動次數',
  totalDuration: '總時長',
  totalBurned: '累計消耗',
  noExerciseRecords: '此期間尚無運動紀錄',
  noExerciseRecordsSub: '每次伸展與散步都很棒，試著記錄今天的活動吧！',
  exerciseSuggestionsTitle: '日常健康活動建議',
  exerciseSuggestionsDisclaimer: '以下僅為一般健康生活建議，並非醫療處方，請依自身狀況量力而為。',
  sugGentleWalkTitle: '每日輕快步行（20–30 分鐘）',
  sugGentleWalkDesc: '溫和低衝擊的日常活動，有助於維持活力與好心情。',
  sugStretchYogaTitle: '晨間伸展與瑜伽（15–20 分鐘）',
  sugStretchYogaDesc: '舒緩久坐僵硬，改善體態並幫助平穩呼吸。',
  sugSteadyCardioTitle: '騎車或游泳（30 分鐘）',
  sugSteadyCardioDesc: '對關節友善的有氧活動，循序漸進培養耐力。',
  sugStrengthTitle: '輕度徒手肌力訓練（20 分鐘）',
  sugStrengthDesc: '每週兩次深蹲、靠牆伏地挺身或彈力帶訓練，維持肌肉活力。',
  reportsTitle: '月度健康報告',
  reportsDesc: '按月檢視體重、BMI、體脂、飲食攝取與運動消耗統計。',
  prevMonth: '上個月',
  nextMonth: '下個月',
  downloadPdf: '下載 PDF 報告',
  generatingPdf: '正在產生 PDF...',
  printReport: '列印報告',
  monthlyComparison: '月度進度對比',
  vsPreviousMonth: '較上月',
  totalMonthlyIntake: '本月總攝取',
  dailyAverageIntake: '日均攝取',
  weightChangeMonth: '本月體重變化',
  bmiHistoryTitle: 'BMI 歷史紀錄',
  dailyCalorieBreakdown: '每日飲食熱量彙整',
  daysLogged: '紀錄天數',
  noDataForMonth: '此月份尚無紀錄資料。',
  settingsTitle: '個人檔案與設定',
  settingsDesc: '管理身體指標、顯示偏好、本機儲存空間與資料備份。',
  personalProfileSection: '個人資料',
  heightLabel: '身高',
  feetLabel: '英尺',
  inchesLabel: '英寸',
  ageLabel: '年齡',
  genderLabel: '性別',
  genderFemale: '女',
  genderMale: '男',
  genderOther: '其他',
  genderPreferNot: '不願透露',
  preferencesSection: '顯示與單位偏好',
  languageLabel: '介面語言',
  unitSystemLabel: '計量單位',
  unitMetric: '公制 (kg, cm, km)',
  unitImperial: '英制 (lbs, ft/in, mi)',
  textSizeLabel: '文字大小',
  textSmall: '小號',
  textMedium: '標準',
  textLarge: '大號',
  themeLabel: '外觀主題',
  themeLight: '淺色模式',
  themeDark: '深色模式',
  storageAndBackupSection: '裝置儲存與備份還原',
  storageUsageTitle: '本機儲存用量',
  localStorageUsed: '紀錄資料 (localStorage)',
  photosStorageUsed: '食物照片 (IndexedDB)',
  photosCountLabel: '已存照片',
  storageWarning: '瀏覽器本機儲存空間使用較高，建議匯出 JSON 備份並清理早期食物照片。',
  storageCritical: '本機儲存空間即將用盡！請立即匯出完整備份，並刪除部分舊照片以免影響儲存。',
  storageTips: '提示：照片已自動壓縮；刪除飲食紀錄時，對應的照片也會從裝置中一併移除。',
  privacyNoticeTitle: '本機隱私與備份說明',
  privacyNoticeBody: '所有健康資料與照片僅保存在目前瀏覽器與裝置中，不會上傳至雲端。清除瀏覽器資料或更換裝置將導致紀錄遺失，請定期匯出 JSON 備份。',
  exportData: '匯出資料',
  exportJsonBackup: '匯出 JSON 完整備份（含照片）',
  exportExcel: '匯出 Excel (.xlsx)',
  exportCsv: '匯出 CSV',
  importJsonBackup: '匯入 JSON 備份',
  importModalTitle: '匯入 JSON 備份',
  importBackupSummary: '備份檔案內容',
  importBackupRecommendation: '強烈建議在匯入前先匯出目前裝置資料作為備份。',
  downloadCurrentFirst: '先下載目前資料備份',
  importModeReplace: '覆蓋現有紀錄',
  importModeReplaceDesc: '清空目前裝置資料，並完全替換為備份中的內容。',
  importModeMerge: '與現有紀錄合併',
  importModeMergeDesc: '保留現有紀錄，並自動略過重複項目後加入備份中的新紀錄。',
  confirmImportBtn: '確認匯入',
  importSuccessToast: '備份匯入成功！',
  importErrorInvalid: '備份檔案格式無效，請選擇有效的 Momo Weight JSON 備份檔案。',
  dangerZoneTitle: '重置所有應用資料',
  resetAllDataBtn: '重置全部資料',
  resetConfirm1Title: '確定要重置所有資料嗎？',
  resetConfirm1Body: '此操作將永久刪除本機上的所有體重、體脂、飲食、照片、運動和個人檔案紀錄。',
  resetConfirm2Title: '最後一次確認',
  resetConfirm2Body: '除非您已提前匯出備份，否則資料將無法復原。確定要全部清空嗎？',
  resetFinalBtn: '確認全部清空',
  resetDoneToast: '所有應用資料已重置。',
  installApp: '安裝應用',
  installIosBtn: '在 iOS 上安裝',
  installIosTitle: '將 Momo Weight 加入主畫面',
  installIosStep1: '1. 點擊 Safari 工具列的「分享」按鈕。',
  installIosStep2: '2. 向下捲動並點選「加入主畫面」。',
  close: '關閉',
  offlineBanner: '離線模式 — 所有新增與修改皆儲存在本機裝置中。',
  dataRecoveredNotice: '啟動完整性檢查已自動從最近的安全快照復原資料。',
  dataRepairedNotice: '啟動時偵測到部分異常欄位，已自動安全修復。',
  migrationNoticeTitle: '資料結構已更新',
  migrationNoticeBody: '您的本機紀錄已自動升級至最新版本，所有歷史紀錄已完整保留，建議定期匯出備份。',
  dismiss: '知道了',
  bunnyMsgGoalReached: '太棒了！你已經達成目標體重！繼續保持健康的生活節奏吧！',
  bunnyMsgGreatProgress: '一步一腳印，你正穩步朝目標邁進！',
  bunnyMsgCalorieBalanced: '今天的熱量控制很均衡，記得多喝水喔！',
  bunnyMsgCalorieOver: '今天熱量稍微超出目標沒關係，明天又是全新的一天！',
  bunnyMsgWelcome: '每一次溫柔的記錄，都是更了解自己的一小步。加油！',
  bunnyMsgLogged: '記錄成功！Momo 已經幫你安全保存在本機裝置中。',
  errRequiredWeight: '請輸入體重數值。',
  errInvalidNumber: '請輸入有效的數字。',
  errWeightRange: '體重需在 20 至 350 kg（44–770 lbs）之間。',
  errRequiredHeight: '請輸入身高數值。',
  errHeightRange: '身高需在 80 至 260 cm 之間。',
  errHeightImperialInvalid: '英寸數值需在 0 至 11.9 之間。',
  errBodyFatEmpty: '請輸入體脂率百分比。',
  errBodyFatRange: '體脂率必須在 0 至 100 之間。',
  errRequiredAge: '請輸入年齡。',
  errAgeRange: '年齡需為 10 至 120 之間的整數。',
  errRequiredCalorieGoal: '請輸入每日熱量目標。',
  errCalorieGoalRange: '每日熱量目標需在 500 至 10,000 大卡之間。',
  errRequiredFoodName: '請輸入食物名稱。',
  errRequiredFoodCalories: '請輸入食物熱量。',
  errFoodCaloriesPositive: '食物熱量必須大於 0。',
  errFoodCaloriesMax: '單筆熱量數值過大（上限 20,000 大卡）。',
  errRequiredDuration: '請輸入運動時長（分鐘）。',
  errDurationRange: '運動時長需在 1 至 1,440 分鐘之間。',
  errRequiredBurnedCalories: '請輸入消耗熱量。',
  errBurnedCaloriesRange: '消耗熱量需在 0 至 15,000 大卡之間。',
  errInvalidDate: '請選擇有效的日曆日期。',
  errImageLoad: '無法處理該圖片，請嘗試 JPG、PNG 或 WebP 格式。',
  errStorageFull: '本機儲存空間已滿，請先匯出備份並刪除部分舊照片。',
  chartSummaryWeight: '展示體重隨時間變化的折線圖。',
  chartSummaryCalories: '展示每日飲食熱量攝取與每日目標對比的長條圖。',
  pdfReportTitle: 'Momo Weight — 月度健康進展報告',
  pdfGeneratedOn: '產生日期',
  pdfProfileSummary: '個人檔案與本月概覽',
  pdfWeightSection: '體重紀錄明細',
  pdfBmiBodyFatSection: 'BMI 與體脂率紀錄',
  pdfFoodSummarySection: '每日飲食熱量彙整',
  pdfExerciseSection: '運動紀錄明細',
};

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
};

export function getT(lang: Language): TranslationDict {
  return TRANSLATIONS[lang] || en;
}

export function getFoodCategoryLabel(
  cat: 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'drinks' | 'others',
  t: TranslationDict
): string {
  switch (cat) {
    case 'breakfast': return t.catBreakfast;
    case 'lunch': return t.catLunch;
    case 'dinner': return t.catDinner;
    case 'snacks': return t.catSnacks;
    case 'drinks': return t.catDrinks;
    default: return t.catOthers;
  }
}

export function getExerciseLabel(
  ex: 'walking' | 'running' | 'cycling' | 'swimming' | 'yoga' | 'strength' | 'hiit' | 'dancing' | 'hiking' | 'other',
  t: TranslationDict
): string {
  switch (ex) {
    case 'walking': return t.exWalking;
    case 'running': return t.exRunning;
    case 'cycling': return t.exCycling;
    case 'swimming': return t.exSwimming;
    case 'yoga': return t.exYoga;
    case 'strength': return t.exStrength;
    case 'hiit': return t.exHiit;
    case 'dancing': return t.exDancing;
    case 'hiking': return t.exHiking;
    default: return t.exOther;
  }
}
