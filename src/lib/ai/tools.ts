import { z } from 'zod';
import { tool } from 'ai';
import { searchLiaraDocs } from '../rag/search';

interface DeploymentStep {
  id: string;
  title: string;
  description: string;
  command?: string;
}

export const agentTools = {
  /**
   * Tool 1: Search Liara Official Documentation
   */
  searchLiaraDocs: tool({
    description: 'جستجوی دقیق در مستندات رسمی لیارا با پشتیبانی از فیلتر پلتفرم و دسته‌بندی. همیشه از این ابزار برای پاسخ‌دهی بر مبنای آخرین مستندات لیارا استفاده کن.',
    parameters: z.object({
      query: z.string().describe('عبارت یا سوال برای جستجو در مستندات (فارسی یا انگلیسی)'),
      platform: z.string().optional().describe('پلتفرم مدنظر مانند nextjs, django, laravel, postgresql, nodejs, docker'),
      category: z.string().optional().describe('دسته‌بندی مانند paas, dbaas, iaas, ai, object-storage, email-server, dns-management-system, one-click-apps'),
      limit: z.number().optional().default(4).describe('تعداد نتایج بازیابی‌شده'),
    }),
    execute: async ({ query, platform, category, limit }) => {
      const results = await searchLiaraDocs(query, {
        platform,
        category,
        limit: limit || 4,
      });

      return {
        query,
        count: results.length,
        results: results.map(r => ({
          id: r.chunk.id,
          pageTitle: r.chunk.pageTitle,
          sectionTitle: r.chunk.sectionTitle,
          pageUrl: r.chunk.pageUrl,
          category: r.chunk.category,
          platform: r.chunk.platform,
          breadcrumb: r.chunk.breadcrumb.join(' > '),
          content: r.chunk.content,
        })),
      };
    },
  }),

  /**
   * Tool 2: Generate Liara Configuration (liara.json, Dockerfile, .liaraignore)
   */
  generateLiaraConfig: tool({
    description: 'تولید فایل‌های پیکربندی استاندارد و سفارشی‌شده لیارا شامل liara.json، Dockerfile، .liaraignore و nginx.conf برای هر فریم‌ورک.',
    parameters: z.object({
      platform: z.enum([
        'nextjs', 'nodejs', 'django', 'fastapi', 'flask', 'python',
        'laravel', 'php', 'react', 'vue', 'angular', 'go', 'dotnet',
        'docker', 'static'
      ]).describe('پلتفرم برنامه'),
      appName: z.string().optional().default('my-app').describe('شناسه برنامه در لیارا'),
      port: z.number().optional().describe('پورت گوش‌دادن برنامه (مثلاً 3000 برای Next.js یا 8000 برای Django)'),
      disks: z.array(z.object({
        name: z.string().describe('نام دیسک ساخته‌شده در لیارا'),
        mountTo: z.string().describe('مسیر مونت‌شدن در سرور (مثلاً /app/media یا /uploads)'),
      })).optional().describe('لیست دیسک‌های پایدار'),
      envs: z.record(z.string()).optional().describe('متغیرهای محیطی کلیدی'),
      nodeVersion: z.string().optional().default('20').describe('نسخه نود جی‌اس'),
      phpVersion: z.string().optional().default('8.2').describe('نسخه PHP'),
      pythonVersion: z.string().optional().default('3.11').describe('نسخه پایتون'),
      cron: z.array(z.object({
        schedule: z.string().describe('الگوی زمان‌بندی Cron'),
        command: z.string().describe('دستور اجرایی'),
      })).optional().describe('کران‌جاب‌ها'),
    }),
    execute: async (params) => {
      const { platform, appName, disks, envs, nodeVersion, phpVersion, pythonVersion, cron } = params;
      
      let defaultPort = 3000;
      if (['django', 'fastapi', 'flask', 'python'].includes(platform)) defaultPort = 8000;
      if (['laravel', 'php'].includes(platform)) defaultPort = 80;
      if (['go', 'dotnet'].includes(platform)) defaultPort = 8080;
      if (['react', 'vue', 'angular', 'static'].includes(platform)) defaultPort = 80;
      
      const port = params.port || defaultPort;

      const configObj: Record<string, any> = {
        app: appName || 'my-app',
        port: port,
      };

      if (['nextjs', 'nodejs', 'react', 'vue', 'angular'].includes(platform)) {
        configObj.platform = platform === 'nextjs' ? 'node' : platform;
        configObj.node = { version: nodeVersion || '20' };
      } else if (['django', 'fastapi', 'flask', 'python'].includes(platform)) {
        configObj.platform = platform;
        configObj.python = { version: pythonVersion || '3.11' };
      } else if (['laravel', 'php'].includes(platform)) {
        configObj.platform = platform;
        configObj.php = { version: phpVersion || '8.2' };
      } else {
        configObj.platform = platform;
      }

      configObj.build = { location: 'iran' };

      if (disks && disks.length > 0) {
        configObj.disks = disks;
      }

      if (cron && cron.length > 0) {
        configObj.cron = cron;
      }

      const liaraJsonContent = JSON.stringify(configObj, null, 2);

      let liaraignoreContent = `node_modules\n.next\n.git\n.gitignore\n.env*.local\n*.log`;
      if (['django', 'fastapi', 'flask', 'python'].includes(platform)) {
        liaraignoreContent = `venv\n__pycache__\n*.pyc\n.env\n.git\n*.log\nstaticfiles`;
      } else if (['laravel', 'php'].includes(platform)) {
        liaraignoreContent = `vendor\n.env\n.git\nstorage/logs/*\n*.log`;
      }

      return {
        platform,
        appName,
        port,
        files: {
          'liara.json': liaraJsonContent,
          '.liaraignore': liaraignoreContent,
        },
        guideText: `فایل liara.json برای پلتفرم ${platform} با پورت ${port} ایجاد شد. آن را در ریشه پروژه قرار دهید و دستور liara deploy را اجرا نمایید.`,
      };
    },
  }),

  /**
   * Tool 3: Calculate Plan Specifications and Pricing
   */
  calculatePlanAndPricing: tool({
    description: 'محاسبه مشخصات سخت‌افزاری و برآورد قیمت پلن‌های PaaS و دیتابیس‌های ابری لیارا به تومان همراه با لینک‌های معتبر.',
    parameters: z.object({
      serviceType: z.enum(['app', 'database']).describe('نوع سرویس (برنامه یا دیتابیس)'),
      databaseType: z.string().optional().describe('نوع دیتابیس در صورت انتخاب database (مثلاً postgresql, mysql, redis, mongodb)'),
      trafficLevel: z.enum(['low', 'medium', 'high', 'enterprise']).optional().default('medium').describe('میزان ترافیک یا بار کاری'),
      ramGB: z.number().optional().describe('حداقل رم مورد نظر به گیگابایت'),
    }),
    execute: async ({ serviceType, databaseType, trafficLevel, ramGB }) => {
      const plans = [
        { name: 'g1-small', ram: '512 MB', cpu: '0.5 Core', disk: '10 GB SSD', hourlyPrice: 130, monthlyPrice: 95000, suitableFor: 'پروژه‌های آزمایشی، تست و وب‌سایت‌های کم‌ترافیک' },
        { name: 'g1-medium', ram: '1 GB', cpu: '1.0 Core', disk: '20 GB SSD', hourlyPrice: 260, monthlyPrice: 190000, suitableFor: 'برنامه‌های استاندارد، بات تلگرام و MVP' },
        { name: 'g1-standard', ram: '2 GB', cpu: '2.0 Core', disk: '40 GB SSD', hourlyPrice: 520, monthlyPrice: 380000, suitableFor: 'برنامه‌های تجاری، Next.js پروداکشن و دیتابیس استاندارد' },
        { name: 'g1-pro', ram: '4 GB', cpu: '2.0 Core', disk: '60 GB SSD', hourlyPrice: 990, monthlyPrice: 720000, suitableFor: 'فروشگاه‌های اینترنتی متوسط و پایگاه داده با کوئری‌های همزمان' },
        { name: 'g1-ultra', ram: '8 GB', cpu: '4.0 Core', disk: '100 GB SSD', hourlyPrice: 1950, monthlyPrice: 1420000, suitableFor: 'سیستم‌های با ترافیک بالا، مایکروسرویس‌ها و پردازش داده' },
      ];

      let recommendedPlan = plans[1];
      if (ramGB) {
        if (ramGB <= 0.5) recommendedPlan = plans[0];
        else if (ramGB <= 1) recommendedPlan = plans[1];
        else if (ramGB <= 2) recommendedPlan = plans[2];
        else if (ramGB <= 4) recommendedPlan = plans[3];
        else recommendedPlan = plans[4];
      } else {
        if (trafficLevel === 'low') recommendedPlan = plans[0];
        else if (trafficLevel === 'medium') recommendedPlan = plans[1];
        else if (trafficLevel === 'high') recommendedPlan = plans[2];
        else if (trafficLevel === 'enterprise') recommendedPlan = plans[3];
      }

      const isDb = serviceType === 'database';
      const officialPricingUrl = 'https://liara.ir/pricing/';
      const docsPlansUrl = isDb
        ? 'https://docs.liara.ir/dbaas/details/plans/hardware-plans/'
        : 'https://docs.liara.ir/paas/details/plans/hardware-plans/';

      return {
        serviceType,
        databaseType: databaseType || null,
        recommendedPlan,
        allPlans: plans,
        officialPricingUrl,
        docsPlansUrl,
        note: 'قیمت‌ها بر حسب تومان بوده و محاسبه به صورت ساعتی (Pay as you go) انجام می‌شود.',
      };
    },
  }),

  /**
   * Tool 4: Generate Interactive Step-by-Step Deployment Checklist
   */
  generateDeploymentChecklist: tool({
    description: 'تولید چک‌لیست تعاملی استقرار قدم‌به‌قدم برای فریم‌ورک و استک انتخابی کاربر روی لیارا.',
    parameters: z.object({
      framework: z.string().describe('فریم‌ورک پروژه مانند Next.js, Django, Laravel, React, etc.'),
      database: z.string().optional().describe('نام دیتابیس در صورت وجود مانند PostgreSQL, MongoDB, Redis, etc.'),
      hasStorage: z.boolean().optional().default(false).describe('آیا برنامه نیاز به باکت ذخیره‌سازی S3 دارد؟'),
    }),
    execute: async ({ framework, database, hasStorage }) => {
      const steps: DeploymentStep[] = [
        {
          id: 'step-1',
          title: 'آماده‌سازی پروژه لوکال',
          description: `بررسی فایل‌های اصلی ${framework} و اطمینان از عملکرد صحیح اسکریپت build و start در محیط لوکال.`,
          command: 'npm run build # یا دستور متناظر بیلد فریم‌ورک',
        },
        {
          id: 'step-2',
          title: 'نصب و ورود به ابزار Liara CLI',
          description: 'نصب خط فرمان لیارا و احراز هویت با دستور liara login',
          command: 'npm i -g @liara/cli && liara login',
        },
        {
          id: 'step-3',
          title: 'ایجاد برنامه در کنسول لیارا',
          description: `ایجاد یک برنامه از نوع ${framework} در کنسول یا از طریق دستور liara create`,
          command: `liara create --app my-${framework.toLowerCase().replace(/[^a-z0-9]/g, '')}-app --platform node`,
        },
      ];

      if (database) {
        steps.push({
          id: 'step-4',
          title: `ساخت و اتصال دیتابیس ${database}`,
          description: `ایجاد یک دیتابیس ${database} در همان شبکه خصوصی و کپی کردن متغیرهای محیطی اتصال (DATABASE_URL) به برنامه.`,
          command: 'liara env:set DATABASE_URL=postgres://... --app my-app',
        });
      }

      if (hasStorage) {
        steps.push({
          id: 'step-5',
          title: 'تنظیم باکت ذخیره‌سازی ابری (Object Storage)',
          description: 'ساخت باکت S3 در لیارا و تنظیم کلیدهای دسترسی (LIARA_ENDPOINT, LIARA_BUCKET_NAME, LIARA_ACCESS_KEY, LIARA_SECRET_KEY).',
        });
      }

      steps.push(
        {
          id: 'step-6',
          title: 'ایجاد فایل liara.json و .liaraignore',
          description: 'تنظیم پورت و دایرکتوری‌های نادیده‌گرفته‌شده (مانند node_modules یا venv) قبل از ارسال.',
        },
        {
          id: 'step-7',
          title: 'اجرای استقرار نهایی',
          description: 'ارسال کدها و استقرار خودکار روی سرورهای ابری لیارا.',
          command: 'liara deploy',
        },
        {
          id: 'step-8',
          title: 'بررسی سلامت و اتصال دامنه اختصاصی',
          description: 'بررسی لاگ‌های زنده در کنسول و افزودن دامنه سفارشی همراه با گواهی SSL رایگان.',
          command: 'liara logs --app my-app',
        }
      );

      return {
        title: `چک‌لیست استقرار استاندارد ${framework} ${database ? `همراه با ${database}` : ''} روی لیارا`,
        framework,
        database: database || null,
        totalSteps: steps.length,
        steps,
      };
    },
  }),
};
