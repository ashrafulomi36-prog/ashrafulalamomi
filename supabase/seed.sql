-- =====================================================================
-- SEED DATA — initial editable content. Re-runnable (ON CONFLICT DO NOTHING).
-- Everything here is editable from /control-room. Nothing is fabricated:
-- no testimonials, no clients, no statistics, no invented URLs or screenshots.
-- =====================================================================

-- ---------- site settings ------------------------------------------
insert into public.site_settings (key, value) values
('general', '{
  "site_title": "Ashraful Alam Omi — Software Developer, AI & Automation Engineer",
  "short_name": "Omi",
  "tagline": "Software Developer | AI & Automation Engineer | Product Builder",
  "description": "Ashraful Alam Omi builds web applications, AI-powered systems and n8n business automation. Transparent pricing, instant quotation, and ongoing technical support.",
  "keywords": "software developer Bangladesh, AI automation engineer, n8n automation, web application development, Chattogram",
  "logo_url": null,
  "favicon_url": null,
  "og_image_url": null,
  "default_theme": "dark"
}'),
('contact', '{
  "email": "ashrafulomi36@gmail.com",
  "phone": "+880 1815 569525",
  "whatsapp": "",
  "linkedin": "https://www.linkedin.com/in/ashraful-omi-1060a6296/",
  "github": "",
  "location": "Chattogram, Bangladesh",
  "intro": "Tell me about your project, a problem you want to solve, or a process you want to automate. I read every message personally."
}'),
('footer', '{
  "text": "Building practical software, AI systems and automation from Chattogram, Bangladesh.",
  "show_social": true
}'),
('nav', '{"work":true,"services":true,"pricing":true,"quote":true,"about":true,"contact":true}'),
('quote', '{
  "disclaimer": "This is an estimate, not a binding contract. The final price is confirmed after I review your requirements.",
  "exclusions": "Domain registration, hosting, third-party subscriptions, paid APIs, payment-gateway and courier fees are separate and are never silently added to the estimate.",
  "notify_note": "I will reply by email or WhatsApp after reviewing your request."
}')
on conflict (key) do nothing;

-- ---------- homepage -----------------------------------------------
insert into public.homepage_content (
  id, hero_eyebrow, hero_headline, hero_subtext, intro, availability_status, availability_label, capabilities,
  final_cta_headline, final_cta_text
) values (
  1,
  'Software Developer · AI & Automation Engineer · Product Builder',
  'I build digital products, intelligent systems and automation that solve real problems.',
  'From modern web applications to AI-powered solutions and business automation, I turn ideas into practical, scalable digital experiences.',
  'I''m Ashraful Alam Omi, a Computer Science and Engineering student at East Delta University, Bangladesh. I start with the problem, design the solution, and ship working software — from first concept to deployment and ongoing support.',
  'available',
  'Available for new projects',
  '[
    {"key":"software","icon":"code","title":"Software Development","description":"Full-stack web applications, dashboards and database-driven systems built for speed, clarity and real day-to-day use.","points":["Business & portfolio websites","Dashboards and admin systems","Booking and database-driven apps"]},
    {"key":"ai","icon":"brain","title":"AI & Intelligent Systems","description":"LLM-powered features, chatbots and agents integrated into the workflows where they actually save time.","points":["LLM-powered workflows","Chatbots and AI agents","Document processing"]},
    {"key":"automation","icon":"workflow","title":"Business Automation","description":"n8n workflows that connect your tools and remove the repetitive manual work holding your team back.","points":["Lead and email automation","Google Sheets and CRM flows","API-based integrations"]}
  ]'::jsonb,
  'Have a problem worth solving?',
  'Tell me what you need. Build an instant estimate with the quotation builder, or send a message and we will talk it through.'
) on conflict (id) do nothing;

-- ---------- about --------------------------------------------------
insert into public.about_content (
  id, headline, biography, profile_image_alt, research_intro, research_interests, beyond_title, beyond_body
) values (
  1,
  'Problems first. Then software.',
  'I''m a Computer Science and Engineering undergraduate at East Delta University, Bangladesh, focused on building software that works in the real world.

My work spans full-stack web applications, AI-powered tools and n8n-based business automation. I care about understanding the problem first, then designing and shipping a solution that is fast, usable and maintainable — and staying available once it is live.',
  'Portrait of Ashraful Alam Omi',
  'Alongside client work, I am interested in making language and AI systems more dependable, especially for Bangla.',
  '[
    {"title":"Bangla NLP","description":"Language technology that works properly for Bangla text."},
    {"title":"Multilingual NLP","description":"Models and systems that serve more than one language well."},
    {"title":"AI evaluation","description":"Measuring whether an AI system actually does what it claims."},
    {"title":"LLM reliability","description":"Making language-model behaviour more consistent and trustworthy."},
    {"title":"Applied AI","description":"Turning AI research into software people can use."}
  ]'::jsonb,
  'DRAPECURVE',
  'Beyond software, I founded DRAPECURVE, a clothing brand. Running a brand sharpens the way I think about products, customers and the business side of every project I build.'
) on conflict (id) do nothing;

insert into public.education (institution, degree, period, details, display_order)
select 'East Delta University, Chattogram', 'B.Sc. in Computer Science and Engineering', '2023 – present', '', 1
where not exists (select 1 from public.education);

insert into public.achievements (title, organization, year, description, category, show_on_home, display_order)
select * from (values
 ('Winner, 3-Minute Thesis Competition', 'East Delta University', '2025', 'Won the EDU 3-Minute Thesis competition presenting INNOVxARO, an AI-powered project recommendation system.', 'competition', true, 1),
 ('Top 10, Intra University Coding Competition', 'East Delta University', '2024', 'Finished 10th in the EDU Intra University Coding Competition 2024.', 'competition', true, 2),
 ('ICPC & NCPC preliminary participant', 'ICPC / NCPC', '2024', 'Took part in both the ICPC and NCPC preliminary programming contests.', 'competition', true, 3),
 ('Sub-Executive, Robotics Society', 'East Delta University', '', 'Sub-Executive of the EDU Robotics Society.', 'leadership', false, 4),
 ('Sub-Executive, Computer Club (AI Research)', 'East Delta University', '', 'Sub-Executive of the EDU Computer Club, AI Research division.', 'leadership', false, 5),
 ('Founder, DRAPECURVE', 'DRAPECURVE', '', 'Founded DRAPECURVE, a clothing brand.', 'venture', false, 6),
 ('Founder of Science Club & Science Fair organiser', 'Noapara High School', '2019', 'Founded the school Science Club and organised its Science Fair.', 'leadership', false, 7)
) as v(title, organization, year, description, category, show_on_home, display_order)
where not exists (select 1 from public.achievements);

-- Skills: only items evidenced by CV / projects are published. The rest are hidden placeholders
-- you can publish from the admin once you are comfortable claiming them.
insert into public.skills (category, name, is_published, display_order) values
 ('Programming','Python',true,1), ('Programming','C++',true,2), ('Programming','C',true,3), ('Programming','JavaScript',true,4),
 ('Programming','TypeScript',false,5),
 ('Frontend','HTML',true,1), ('Frontend','CSS',false,2), ('Frontend','React',false,3), ('Frontend','Next.js',false,4), ('Frontend','Tailwind CSS',false,5),
 ('Backend','API integrations',true,1), ('Backend','Node.js',false,2),
 ('Database','PostgreSQL',false,1), ('Database','Supabase',false,2),
 ('AI & Machine Learning','LLM integrations',true,1), ('AI & Machine Learning','AI agents',true,2), ('AI & Machine Learning','NumPy',false,3),
 ('Automation','n8n',true,1), ('Automation','Workflow automation',true,2),
 ('Deployment & Tools','Vercel',true,1), ('Deployment & Tools','Git & GitHub',false,2)
on conflict (category, name) do nothing;

-- ---------- project categories & projects ---------------------------
insert into public.project_categories (slug, name, display_order) values
 ('web-applications','Web Applications',1), ('business-solutions','Business Solutions',2), ('ai-applications','AI Applications',3),
 ('automation','Automation',4), ('research-experiments','Research & Experiments',5), ('other-projects','Other Projects',6)
on conflict (slug) do nothing;

insert into public.projects (slug, title, short_description, full_description, category_id, status, live_url, extra_links, award,
                             problem, solution, is_featured, is_published, display_order, layout_variant)
select 'dentalcare', 'DentalCare',
 'A practical healthcare website and management solution for doctor information, patient management and appointment-related workflows.',
 'A practical healthcare website and management solution designed to simplify doctor information, patient management and appointment-related workflows.',
 (select id from public.project_categories where slug='business-solutions'), 'live',
 'https://dentalcare-cyan.vercel.app/',
 '[{"label":"Doctor dashboard","url":"https://dentalcare-cyan.vercel.app/doctor"}]'::jsonb, null,
 'Clinics need a clear way to present doctor information and keep patient and appointment workflows organised.',
 'A clinic website paired with a doctor dashboard that brings doctor information, patient management and appointment-related workflows together.',
 true, true, 1, 'showcase'
where not exists (select 1 from public.projects where slug='dentalcare');

insert into public.projects (slug, title, short_description, full_description, category_id, status, problem, solution, is_featured, is_published, display_order, layout_variant)
select 'khabar-ai', 'KHABAR AI',
 'An AI-powered nutrition and food recognition app that makes calorie tracking more accessible, particularly for Bangladeshi food.',
 'An AI-powered nutrition and food recognition application focused on making calorie and nutrition tracking more accessible, particularly for Bangladeshi food.',
 (select id from public.project_categories where slug='ai-applications'), 'in_development',
 'Calorie and nutrition tracking is hard to do accurately for everyday Bangladeshi food.',
 'An AI-powered application that recognises food and surfaces nutrition information, built with Bangladeshi dishes in mind.',
 true, true, 2, 'split'
where not exists (select 1 from public.projects where slug='khabar-ai');

insert into public.projects (slug, title, short_description, full_description, category_id, status, award, problem, solution, is_featured, is_published, display_order, layout_variant)
select 'innovxaro', 'INNOVxARO',
 'An AI-powered project recommendation system that helps engineering students find projects that fit their background, skills and interests.',
 'An AI-powered project recommendation system that helps engineering students discover suitable projects based on their academic background, skills and interests.',
 (select id from public.project_categories where slug='ai-applications'), 'completed',
 'Winner — EDU 3-Minute Thesis',
 'Engineering students often struggle to find project ideas that fit their academic background, skills and interests.',
 'An AI-powered recommendation system that matches students with suitable projects based on who they are and what they can do.',
 true, true, 3, 'standard'
where not exists (select 1 from public.projects where slug='innovxaro');

insert into public.projects (slug, title, short_description, full_description, category_id, status, problem, solution, is_featured, is_published, display_order, layout_variant)
select 'bloodlink', 'BloodLink',
 'A digital solution focused on improving access to blood donation-related information and connections.',
 'A digital solution focused on improving access to blood donation-related information and connections.',
 (select id from public.project_categories where slug='web-applications'), 'prototype',
 'Finding blood donation information and the right connections quickly is difficult when it matters most.',
 'A digital solution that improves access to blood donation-related information and connections.',
 true, true, 4, 'standard'
where not exists (select 1 from public.projects where slug='bloodlink');


-- Drafts taken from your CV. Hidden until you review and publish them in the admin.
insert into public.projects (slug, title, short_description, full_description, category_id, status, technologies, is_featured, is_published, display_order)
select 'cold-email-agent', 'Cold Email Sending Agent',
 'An n8n agent that sends cold emails explaining services to potential customers.',
 'An n8n-based agent that sends cold emails explaining the services a business offers to potential customers.',
 (select id from public.project_categories where slug='automation'), 'completed', array['n8n'], false, false, 10
where not exists (select 1 from public.projects where slug='cold-email-agent');

insert into public.projects (slug, title, short_description, full_description, category_id, status, technologies, is_featured, is_published, display_order)
select 'cpu-scheduling-ui', 'CPU Scheduling Algorithm UI',
 'A browser UI connected to operating-system CPU scheduling algorithms implemented in JavaScript.',
 'A UI built with HTML, connected on the backend to CPU scheduling algorithms from operating systems, implemented in JavaScript.',
 (select id from public.project_categories where slug='research-experiments'), 'completed', array['HTML','JavaScript'], false, false, 11
where not exists (select 1 from public.projects where slug='cpu-scheduling-ui');

-- ---------- services ------------------------------------------------
insert into public.services (slug, title, tagline, problem, description, benefit, icon, price_from, price_label, show_on_home, display_order)
values
('website-development','Website Development','Websites and web applications that bring in enquiries and run your business.',
 'Your business needs a credible online presence, but a template site cannot handle your bookings, content or customers.',
 'I build modern websites and web applications for individuals, startups and businesses — designed around what your visitors need to do and what you need to manage.',
 'Get a fast, professional site you can update yourself, with the features your business actually needs.','code',15000,'Starting from',true,1),
('ai-intelligent-systems','AI & Intelligent Systems','AI that does useful work inside your product or operations.',
 'You want to use AI, but not as a gimmick — it has to fit your data, your process and your budget.',
 'I design and integrate AI-powered applications, chatbots and LLM workflows, and connect them to your documents, databases and tools.',
 'Reduce manual effort and speed up decisions with AI that is scoped to a real task.','brain',null,'Custom quote',true,2),
('business-automation','Business Automation','Connect your tools. Stop copying data by hand.',
 'Your team loses hours every week moving information between forms, sheets, inboxes and CRMs.',
 'I build n8n workflows that automate repetitive operations — from lead capture and email to reporting and AI-assisted customer support.',
 'Stop wasting hours transferring information between tools. Automate repetitive operations and let your team focus on work that actually matters.','workflow',5000,'Starting from',true,3),
('maintenance-support','Maintenance & Technical Support','Someone to keep it updated, secure and fast after launch.',
 'Launching is the easy part. Sites break, dependencies age and small changes pile up with nobody responsible.',
 'Ongoing care for your website or application: updates, fixes, monitoring and technical help on a monthly plan.',
 'Keep your product healthy and your questions answered without hiring a full-time developer.','shield',1500,'From / month',true,4)
on conflict (slug) do nothing;

insert into public.service_features (service_id, label, description, display_order)
select s.id, f.label, f.description, f.ord
from public.services s
join (values
 ('website-development','Business websites','Clear, conversion-focused company sites.',1),
 ('website-development','Professional portfolio websites','Showcase your work with a site you can edit.',2),
 ('website-development','Healthcare and clinic websites','Doctor information, enquiries and appointment flows.',3),
 ('website-development','Custom dashboards','Turn your data into something your team can act on.',4),
 ('website-development','Admin management systems','Manage content, customers and orders without code.',5),
 ('website-development','Booking and appointment systems','Let customers book without phone tag.',6),
 ('website-development','Database-driven applications','Structured data, authentication and role-based access.',7),
 ('ai-intelligent-systems','AI-powered applications','Products where AI is the core of the experience.',1),
 ('ai-intelligent-systems','AI chatbot integrations','Answer customers from your own knowledge base.',2),
 ('ai-intelligent-systems','LLM-powered workflows','Summarise, classify and draft inside your process.',3),
 ('ai-intelligent-systems','Document processing','Extract and organise information from documents.',4),
 ('ai-intelligent-systems','AI-assisted business operations','Support decisions and reduce repetitive review.',5),
 ('ai-intelligent-systems','Custom AI integrations','Connect AI APIs to your existing systems.',6),
 ('business-automation','Lead management automation','Capture, route and follow up on leads automatically.',1),
 ('business-automation','Email automation','Send the right message at the right moment.',2),
 ('business-automation','Google Sheets automation','Keep spreadsheets updated without manual entry.',3),
 ('business-automation','CRM workflow automation','Sync customer data across the tools you use.',4),
 ('business-automation','Automated reporting','Scheduled reports delivered where you need them.',5),
 ('business-automation','Form-to-database workflows','Send form submissions straight into your database.',6),
 ('business-automation','AI-powered customer support','First-line replies with human escalation.',7),
 ('business-automation','API-based integrations','Connect systems that do not talk to each other.',8),
 ('maintenance-support','Website updates','Content and layout changes handled for you.',1),
 ('maintenance-support','Security and dependency updates','Keep libraries and platforms current.',2),
 ('maintenance-support','Bug fixes','Problems found, diagnosed and fixed.',3),
 ('maintenance-support','Database maintenance','Healthy, tidy and backed-up data.',4),
 ('maintenance-support','Performance optimization','Keep pages fast as your site grows.',5),
 ('maintenance-support','Feature improvements','Small enhancements as your needs change.',6),
 ('maintenance-support','Backup monitoring','Check that backups are really running.',7),
 ('maintenance-support','Technical assistance','A developer to ask when something is unclear.',8)
) as f(slug,label,description,ord) on f.slug = s.slug
where not exists (select 1 from public.service_features sf where sf.service_id = s.id);

-- ---------- pricing packages ---------------------------------------
insert into public.pricing_packages
 (slug, name, category, description, audience, base_price, includes, excludes, note, is_recommended, show_on_pricing, show_in_quote, display_order)
values
('starter-website','Starter Website','website','A clean, fast website to get your presence online.','For individuals, professionals and small businesses.',15000,
 array['Up to 4 standard pages','Responsive design','Modern UI','Contact form','WhatsApp integration','Basic on-page SEO','Basic performance optimization','Deployment assistance'],
 array['Domain registration and hosting fees','Content writing and photography','Pages beyond the included four (priced as add-ons)'],
 '',false,true,true,1),
('business-website','Business Website','website','A stronger online presence with a proper customer enquiry system.','For businesses that need more than a brochure site.',29000,
 array['Up to 7 standard pages','Custom UI/UX','Responsive design','Dynamic content where required','Contact and enquiry forms','WhatsApp integration','Basic SEO','Analytics integration','Performance optimization','Deployment','Initial post-launch support'],
 array['Domain registration and hosting fees','Content writing and photography','Pages beyond the included seven (priced as add-ons)'],
 '',true,true,true,2),
('advanced-web-app','Advanced Web Application','website','Custom software for businesses that need more than a conventional website.','For businesses with workflows, users and data to manage.',45000,
 array['Scoped from: custom dashboards','Admin panel','Database integration','Authentication and role-based access','Appointment systems','Document management','Advanced forms','API integrations'],
 array['Third-party service and API costs','Hosting and domain fees'],
 'Final pricing depends on functionality and complexity. Features are selected and priced in the quotation builder.',false,true,true,3),
('ecommerce-website','Ecommerce Website','website','A basic ecommerce foundation you can grow from.','For sellers ready to take orders online.',35000,
 array['Basic ecommerce foundation','Optional: product management','Optional: shopping cart and checkout','Optional: order and inventory management','Optional: customer dashboard'],
 array['Payment gateway, courier and other third-party integration costs (quoted separately)','Unlimited products or complex integrations at the starting price','Hosting and domain fees'],
 'Optional features are priced as add-ons in the quotation builder.',false,true,true,4),
('n8n-basic','Basic Automation','automation','One simple workflow that removes a repetitive task.','For a single, well-defined automation.',5000,
 array['One simple workflow','Basic app integration','Trigger and action configuration','Testing and deployment assistance'],
 array['AI API usage costs','Hosting','External software subscriptions'],
 '',false,true,true,10),
('n8n-workflow','Workflow Automation','automation','Connected, multi-step automation with logic and error handling.','For processes spanning several tools.',12000,
 array['Multiple connected workflow steps','Google Sheets / Gmail integration','Conditional logic','Data processing','Error handling','Testing'],
 array['AI API usage costs','Hosting','External software subscriptions'],
 'Complex multi-system solutions receive a custom quote.',false,true,true,11),
('n8n-ai','AI-Powered Automation','automation','Automation that reads, classifies and decides using AI.','For workflows that need intelligent processing.',20000,
 array['AI API integration','n8n workflow','Intelligent data processing','Multiple integrations','Conditional automation','Testing and documentation'],
 array['AI API usage costs','Hosting','External software subscriptions'],
 'Complex multi-system solutions receive a custom quote.',false,true,true,12),
('ai-integration','AI Integration','ai','AI features integrated into your product or operations.','Scoped individually.',null,
 array[]::text[], array['AI API usage and hosting costs'],
 'Priced after reviewing requirements.',false,false,true,20),
('custom-project','Custom Project','custom','Something specific that does not fit a package.','Scoped individually.',null,
 array[]::text[], array[]::text[], 'Requires manual assessment.',false,false,true,21),
('other','Other','other','Not sure yet? Describe what you need.','Scoped individually.',null,
 array[]::text[], array[]::text[], 'Requires manual assessment.',false,false,true,22)
on conflict (slug) do nothing;

-- ---------- pricing features (add-ons) -----------------------------
-- Website add-ons use the prices you specified. n8n / AI add-ons are left without a price on purpose:
-- they are flagged "requires manual assessment" until you set a price in Pricing Manager.
insert into public.pricing_features (key, group_name, label, description, applies_to, included_in, price, pricing_mode, unit_label, max_quantity, is_starting_price, display_order)
values
('extra_page','Pages & Design','Additional standard page','Each page beyond those included in your package.','{website}','{}',1500,'per_unit','page',20,true,1),
('landing_page','Pages & Design','Custom landing page','A focused, conversion-oriented page.','{website}','{}',2500,'per_unit','landing page',10,true,2),
('premium_ui','Pages & Design','Premium custom UI/UX','Bespoke interface and interaction design.','{website}','{business-website}',3000,'fixed','',1,true,3),
('responsive_opt','Pages & Design','Responsive mobile optimization','Layouts tuned for phones and tablets.','{website}','{starter-website,business-website,advanced-web-app,ecommerce-website}',0,'fixed','',1,false,4),
('extra_language','Pages & Design','Additional language support','Add another language to the site.','{website}','{}',4000,'fixed','',1,true,5),
('contact_form','Functionality','Contact form','Messages delivered to you and stored for follow-up.','{website}','{starter-website,business-website}',1000,'fixed','',1,true,10),
('whatsapp','Functionality','WhatsApp integration','One-tap WhatsApp contact for visitors.','{website}','{starter-website,business-website}',500,'fixed','',1,true,11),
('admin_dashboard','Functionality','Admin dashboard','Manage your content and data without code.','{website}','{}',5000,'fixed','',1,true,12),
('database','Functionality','Database integration','Structured, secure data storage.','{website}','{}',3000,'fixed','',1,true,13),
('auth','Functionality','User authentication','Sign-up and login for your users.','{website}','{}',3000,'fixed','',1,true,14),
('rbac','Functionality','Role-based access','Different permissions for different users.','{website}','{}',2500,'fixed','',1,true,15),
('booking','Functionality','Appointment booking','Customers book available time slots.','{website}','{}',4000,'fixed','',1,true,16),
('doc_upload','Functionality','Document upload and management','Upload, store and organise files.','{website}','{}',4000,'fixed','',1,true,17),
('blog_cms','Functionality','Blog / content management','Publish and edit posts yourself.','{website}','{}',3000,'fixed','',1,true,18),
('search_filter','Functionality','Search and filtering','Help visitors find things quickly.','{website}','{}',2000,'fixed','',1,true,19),
('payment_gateway','Functionality','Payment gateway integration','Starting integration fee; gateway charges are separate.','{website}','{}',5000,'fixed','',1,true,20),
('adv_analytics','Functionality','Advanced analytics','Deeper tracking beyond basic analytics.','{website}','{}',2000,'fixed','',1,true,21),
('basic_seo','SEO & Performance','Basic SEO','Titles, descriptions, sitemap and structure.','{website}','{starter-website,business-website,advanced-web-app,ecommerce-website}',0,'fixed','',1,false,30),
('adv_seo','SEO & Performance','Advanced SEO setup','Structured data, deeper on-page optimisation.','{website}','{}',3000,'fixed','',1,true,31),
('perf_opt','SEO & Performance','Performance optimization','Extra speed tuning for Core Web Vitals.','{website}','{business-website}',2000,'fixed','',1,true,32),
('analytics_integration','SEO & Performance','Analytics integration','Traffic and conversion tracking.','{website}','{business-website}',1000,'fixed','',1,true,33),

('n8n_workflows','Automation scope','Number of workflows','How many separate workflows you need.','{automation}','{}',null,'manual','workflow',20,true,40),
('n8n_integrations','Automation scope','Number of integrations','How many apps or services are connected.','{automation}','{}',null,'manual','integration',20,true,41),
('google_workspace','Automation scope','Google Workspace integration','Sheets, Gmail, Drive, Calendar.','{automation}','{n8n-workflow}',null,'manual','',1,true,42),
('crm_integration','Automation scope','CRM integration','Sync with your CRM.','{automation}','{}',null,'manual','',1,true,43),
('ai_api_integration','Automation scope','AI API integration','Use an AI model inside the workflow.','{automation}','{n8n-ai}',null,'manual','',1,true,44),
('conditional_logic','Automation scope','Conditional logic','Branching rules and decisions.','{automation}','{n8n-workflow,n8n-ai}',null,'manual','',1,true,45),
('auto_reporting','Automation scope','Automated reporting','Scheduled reports sent automatically.','{automation}','{}',null,'manual','',1,true,46),
('error_handling','Automation scope','Error handling','Retries, alerts and failure paths.','{automation}','{n8n-workflow}',null,'manual','',1,true,47),
('notifications','Automation scope','Notifications','Email, chat or SMS alerts.','{automation}','{}',null,'manual','',1,true,48),
('documentation','Automation scope','Documentation','Written guide for your workflows.','{automation}','{n8n-ai}',null,'manual','',1,true,49),

('ai_chatbot','AI features','Chatbot','Conversational assistant for your site or team.','{ai}','{}',null,'manual','',1,true,60),
('ai_doc_processing','AI features','Document processing','Extract and organise data from documents.','{ai}','{}',null,'manual','',1,true,61),
('ai_search','AI features','AI-powered search','Semantic search over your content.','{ai}','{}',null,'manual','',1,true,62),
('ai_content','AI features','AI content generation','Drafting and summarising with an LLM.','{ai}','{}',null,'manual','',1,true,63),
('ai_llm_api','AI features','LLM API integration','Connect an LLM provider to your system.','{ai}','{}',null,'manual','',1,true,64),
('ai_rag','AI features','Knowledge base / RAG','Answers grounded in your own documents.','{ai}','{}',null,'manual','',1,true,65),
('ai_agent','AI features','Custom AI agent','An agent that takes actions on your behalf.','{ai}','{}',null,'manual','',1,true,66),
('ai_database','AI features','Database integration','Connect AI features to your data.','{ai}','{}',null,'manual','',1,true,67)
on conflict (key) do nothing;

-- ---------- maintenance plans --------------------------------------
-- included_hours is intentionally blank: define your real monthly hours in Pricing Manager.
insert into public.maintenance_plans (slug, name, description, price, included_hours, includes, excludes, is_recommended, display_order)
values
('basic-care','Basic Care','Essential upkeep for a small, stable website.',1500,'',
 array['Basic website health checks','Small text and image updates','Basic troubleshooting','Dependency / security update checks','Monthly support'],
 array['New features, redesigns or additional pages','Paid third-party services'], false, 1),
('standard-care','Standard Care','Regular care for a site that changes often.',3000,'',
 array['Everything in Basic Care','Regular content updates','Bug fixing','Performance checks','Backup checks','Minor layout adjustments','Priority support'],
 array['New features, redesigns or additional pages','Paid third-party services'], true, 2),
('active-support','Active Support','Hands-on support for a product you rely on.',5000,'',
 array['Everything in Standard Care','More frequent technical assistance','Small feature improvements','More involved troubleshooting','Monthly maintenance report','Priority handling'],
 array['Major new features, redesigns or extensive development (quoted separately)','Paid third-party services'], false, 3)
on conflict (slug) do nothing;

-- ---------- pricing rules (inactive by default: nothing is charged silently) ----
insert into public.pricing_rules (key, label, description, kind, value, trigger_type, trigger_value, is_active, display_order)
values ('rush_delivery','Rush delivery (under 2 weeks)','Optional complexity adjustment for very short timelines. Disabled by default; enable and set the percentage in Pricing Manager.','multiplier',0.20,'timeline','urgent',false,1)
on conflict (key) do nothing;

-- ---------- FAQs ----------------------------------------------------
insert into public.faqs (page, question, answer, display_order)
select 'pricing', q, a, o from (values
 ('Are these prices final?','No. Prices shown are starting prices. The final amount depends on functionality and complexity and is confirmed after I review your requirements.',1),
 ('What is not included in the price?','Domain registration, hosting, third-party subscriptions, paid APIs, payment-gateway fees and courier integrations are separate and are listed clearly, never silently added.',2),
 ('What if I need something that is not listed?','Describe it in the quotation builder. Custom requirements are marked for manual assessment and priced after review.',3),
 ('Does monthly maintenance include new features?','No. Maintenance covers upkeep, fixes and small adjustments. Major new features, redesigns and additional pages are quoted separately.',4),
 ('Do I need an account to get a quotation?','No. The quotation builder needs no login. You only leave your contact details so I can reply.',5),
 ('How long will my project take?','It depends on scope. You tell me your preferred timeline in the quotation builder and I confirm what is realistic after reviewing your requirements.',6)
) as v(q,a,o)
where not exists (select 1 from public.faqs);

-- NOTE: testimonials, project screenshots, GitHub URLs and the CV are intentionally NOT seeded.
