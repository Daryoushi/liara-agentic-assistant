export interface UserProfile {
  framework?: string;
  database?: string;
  cloudService?: string;
  experienceLevel?: 'beginner' | 'intermediate' | 'expert';
  deploymentMethod?: 'cli' | 'console' | 'dockerfile';
  disksRequired?: boolean;
  domainConfigured?: boolean;
  lastUpdated?: string;
}

const FRAMEWORK_KEYWORDS: Record<string, string> = {
  'nextjs': 'Next.js',
  'next.js': 'Next.js',
  'next': 'Next.js',
  'react': 'React',
  'vue': 'Vue.js',
  'angular': 'Angular',
  'nuxt': 'Nuxt.js',
  'django': 'Django',
  'fastapi': 'FastAPI',
  'flask': 'Flask',
  'python': 'Python',
  'laravel': 'Laravel',
  'php': 'PHP',
  'nodejs': 'Node.js',
  'node': 'Node.js',
  'express': 'Express.js',
  'nest': 'NestJS',
  'go': 'Go',
  'golang': 'Go',
  '.net': '.NET',
  'dotnet': '.NET',
  'docker': 'Docker',
  'static': 'HTML/Static',
  'wordpress': 'WordPress',
};

const DB_KEYWORDS: Record<string, string> = {
  'postgres': 'PostgreSQL',
  'postgresql': 'PostgreSQL',
  'mysql': 'MySQL',
  'mariadb': 'MariaDB',
  'mongo': 'MongoDB',
  'mongodb': 'MongoDB',
  'redis': 'Redis',
  'elasticsearch': 'Elasticsearch',
  'rabbitmq': 'RabbitMQ',
  'sqlite': 'SQLite',
};

/**
 * Extract / update user profile based on conversation text
 */
export function extractUserProfileFromMessage(
  message: string,
  existingProfile: UserProfile = {}
): UserProfile {
  const normalized = message.toLowerCase();
  const updated: UserProfile = { ...existingProfile };

  // Detect Framework
  for (const [key, name] of Object.entries(FRAMEWORK_KEYWORDS)) {
    if (new RegExp(`\\b${key}\\b`, 'i').test(normalized) || normalized.includes(key)) {
      updated.framework = name;
      break;
    }
  }

  // Detect Database
  for (const [key, name] of Object.entries(DB_KEYWORDS)) {
    if (new RegExp(`\\b${key}\\b`, 'i').test(normalized) || normalized.includes(key)) {
      updated.database = name;
      break;
    }
  }

  // Detect Deployment Method
  if (normalized.includes('cli') || normalized.includes('ترمینال') || normalized.includes('دستور')) {
    updated.deploymentMethod = 'cli';
  } else if (normalized.includes('کنسول') || normalized.includes('پنل') || normalized.includes('console') || normalized.includes('ui')) {
    updated.deploymentMethod = 'console';
  } else if (normalized.includes('داکر') || normalized.includes('dockerfile')) {
    updated.deploymentMethod = 'dockerfile';
  }

  // Detect Experience Level
  if (normalized.includes('مبتدی') || normalized.includes('تازه کار') || normalized.includes('اولین بار') || normalized.includes('صفر تا صد')) {
    updated.experienceLevel = 'beginner';
  } else if (normalized.includes('حرفه‌ای') || normalized.includes('ci/cd') || normalized.includes('github actions') || normalized.includes('cluster')) {
    updated.experienceLevel = 'expert';
  }

  // Detect Disks / Persistent Storage
  if (normalized.includes('دیسک') || normalized.includes('disk') || normalized.includes('volume') || normalized.includes('پایدار')) {
    updated.disksRequired = true;
  }

  // Detect Domain
  if (normalized.includes('دامنه') || normalized.includes('domain') || normalized.includes('dns') || normalized.includes('ssl')) {
    updated.domainConfigured = true;
  }

  updated.lastUpdated = new Date().toISOString();
  return updated;
}

/**
 * Format User Profile into an actionable System Prompt injection
 */
export function formatProfileForSystemPrompt(profile: UserProfile): string {
  const parts: string[] = [];

  if (profile.framework) {
    parts.push(`- **فریم‌ورک کاربر**: ${profile.framework} (تمام نمونه‌کدها، دستورات استقرار و کانفیگ‌ها را به‌صورت پیش‌فرض برای این فریم‌ورک ارائه بده)`);
  }
  if (profile.database) {
    parts.push(`- **دیتابیس انتخابی**: ${profile.database} (در راهنمایی‌های اتصال و متغیرهای محیطی، از متغیرها و تنظیمات ${profile.database} استفاده کن)`);
  }
  if (profile.deploymentMethod) {
    const methodNames = {
      cli: 'ابزار Liara CLI (ترمینال)',
      console: 'کنسول وب لیara (داشبورد)',
      dockerfile: 'استقرار سفارشی با Dockerfile',
    };
    parts.push(`- **روش استقرار مورد علاقه**: ${methodNames[profile.deploymentMethod]}`);
  }
  if (profile.experienceLevel) {
    const levelDesc = {
      beginner: 'مبتدی (توضیحات روان، مرحله‌به‌مرحله و با کمترین پیش‌فرض‌های فنی)',
      intermediate: 'متوسط (نکات کاربردی و دستورات سریع)',
      expert: 'حرفه‌ای (مختصر، متمرکز بر معماری، CI/CD و بهینه‌سازی)',
    };
    parts.push(`- **سطح تجربه**: ${levelDesc[profile.experienceLevel]}`);
  }

  if (parts.length === 0) {
    return 'هنوز اطلاعات مشخصی از استک کاربر استخراج نشده است. در صورت نیاز به اطلاعات بیشتر، سوالات شفاف‌سازی کوتاه بپرس.';
  }

  return `### مشخصات و پروفایل فعال کاربر (Personalization Profile):\n${parts.join('\n')}\n\n*دستورالعمل شخصی‌سازی*: در تمامی پاسخ‌ها، توصیه‌ها، تولید فایل‌های liara.json و نمونه‌کدها این پروفایل را مبنا قرار بده و پاسخ را برای استک او شخصی‌سازی کن بدون اینکه کاربر مجبور به تکرار باشد.`;
}
