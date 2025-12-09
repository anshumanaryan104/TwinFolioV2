-- Fixed University Seed Data
-- This file has been corrected to match the beyondcampus-complete-schema.sql structure
-- Column names and data types now align with the schema definition

INSERT INTO universities (
  id,
  name,
  short_name,
  country,
  city,
  location,
  world_ranking,
  programs,
  tuition_min,
  tuition_max,
  currency,
  admission_rate,
  website_url,
  description
) VALUES
(
  gen_random_uuid(),
  'Massachusetts Institute of Technology',
  'MIT',
  'USA',
  'Cambridge',
  'Cambridge, MA',
  1,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Technology", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Physics", "level": "undergraduate"}
  ]'::jsonb,
  50000,
  70000,
  'USD',
  6.70,
  'https://www.mit.edu',
  'Pioneering innovation in technology and engineering since 1861. Leading institution in STEM education and research.'
),
(
  gen_random_uuid(),
  'Stanford University',
  'Stanford',
  'USA',
  'Stanford',
  'Stanford, CA',
  2,
  '[
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Innovation", "level": "undergraduate"}
  ]'::jsonb,
  55000,
  75000,
  'USD',
  4.30,
  'https://www.stanford.edu',
  'Where Silicon Valley dreams take shape and innovation thrives. Home to groundbreaking research and entrepreneurship.'
),
(
  gen_random_uuid(),
  'Harvard University',
  'Harvard',
  'USA',
  'Cambridge',
  'Cambridge, MA',
  3,
  '[
    {"name": "Business", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Liberal Arts", "level": "undergraduate"}
  ]'::jsonb,
  50000,
  70000,
  'USD',
  4.60,
  'https://www.harvard.edu',
  'Cultivating leaders and scholars in America''s oldest university. Excellence across all disciplines since 1636.'
),
(
  gen_random_uuid(),
  'University of California, Berkeley',
  'UC Berkeley',
  'USA',
  'Berkeley',
  'Berkeley, CA',
  10,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Public Policy", "level": "undergraduate"}
  ]'::jsonb,
  40000,
  60000,
  'USD',
  14.50,
  'https://www.berkeley.edu',
  'Leading public research university driving global progress. Top-ranked programs in engineering and sciences.'
),
(
  gen_random_uuid(),
  'Carnegie Mellon University',
  'CMU',
  'USA',
  'Pittsburgh',
  'Pittsburgh, PA',
  28,
  '[
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Robotics", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Drama", "level": "undergraduate"}
  ]'::jsonb,
  55000,
  75000,
  'USD',
  13.00,
  'https://www.cmu.edu',
  'Where computer science meets creativity and robots come to life. World leader in AI and robotics research.'
),
(
  gen_random_uuid(),
  'Yale University',
  'Yale',
  'USA',
  'New Haven',
  'New Haven, CT',
  11,
  '[
    {"name": "Law", "level": "undergraduate"},
    {"name": "Liberal Arts", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Drama", "level": "undergraduate"}
  ]'::jsonb,
  55000,
  75000,
  'USD',
  6.30,
  'https://www.yale.edu',
  'Gothic architecture houses centuries of academic excellence. Renowned for liberal arts and professional schools.'
),
(
  gen_random_uuid(),
  'Princeton University',
  'Princeton',
  'USA',
  'Princeton',
  'Princeton, NJ',
  7,
  '[
    {"name": "Mathematics", "level": "undergraduate"},
    {"name": "Physics", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Public Policy", "level": "undergraduate"}
  ]'::jsonb,
  50000,
  70000,
  'USD',
  5.80,
  'https://www.princeton.edu',
  'Intimate learning environment fostering intellectual curiosity. Strong undergraduate focus with world-class research.'
),
(
  gen_random_uuid(),
  'Columbia University',
  'Columbia',
  'USA',
  'New York',
  'New York, NY',
  19,
  '[
    {"name": "Journalism", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Urban Studies", "level": "undergraduate"}
  ]'::jsonb,
  60000,
  80000,
  'USD',
  5.40,
  'https://www.columbia.edu',
  'Manhattan campus where journalism and world affairs converge. Ivy League education in the heart of NYC.'
),
(
  gen_random_uuid(),
  'University of Oxford',
  'Oxford',
  'UK',
  'Oxford',
  'Oxford, England',
  4,
  '[
    {"name": "Law", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Philosophy", "level": "undergraduate"},
    {"name": "Politics", "level": "undergraduate"}
  ]'::jsonb,
  25000,
  35000,
  'GBP',
  17.50,
  'https://www.ox.ac.uk',
  'The oldest university in the English-speaking world. 800+ years of academic excellence and tradition.'
),
(
  gen_random_uuid(),
  'University of Cambridge',
  'Cambridge',
  'UK',
  'Cambridge',
  'Cambridge, England',
  5,
  '[
    {"name": "Mathematics", "level": "undergraduate"},
    {"name": "Physics", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"}
  ]'::jsonb,
  25000,
  35000,
  'GBP',
  21.00,
  'https://www.cam.ac.uk',
  'Historic institution producing Nobel laureates and world leaders. Collegiate system with cutting-edge research.'
),
(
  gen_random_uuid(),
  'Imperial College London',
  'Imperial',
  'UK',
  'London',
  'London, England',
  9,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"}
  ]'::jsonb,
  30000,
  40000,
  'GBP',
  14.30,
  'https://www.imperial.ac.uk',
  'Science and technology powerhouse in central London. Leading research institution in STEM fields.'
),
(
  gen_random_uuid(),
  'University of Toronto',
  'U of T',
  'Canada',
  'Toronto',
  'Toronto, ON',
  21,
  '[
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"}
  ]'::jsonb,
  45000,
  65000,
  'CAD',
  43.00,
  'https://www.utoronto.ca',
  'Canada''s premier research university. Diverse programs and world-class faculty in a multicultural city.'
),
(
  gen_random_uuid(),
  'University of British Columbia',
  'UBC',
  'Canada',
  'Vancouver',
  'Vancouver, BC',
  34,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Arts", "level": "undergraduate"}
  ]'::jsonb,
  40000,
  60000,
  'CAD',
  52.00,
  'https://www.ubc.ca',
  'Beautiful campus with ocean and mountain views. Strong research programs and international reputation.'
),
(
  gen_random_uuid(),
  'McGill University',
  'McGill',
  'Canada',
  'Montreal',
  'Montreal, QC',
  31,
  '[
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Arts", "level": "undergraduate"}
  ]'::jsonb,
  35000,
  55000,
  'CAD',
  46.00,
  'https://www.mcgill.ca',
  'Canada''s most international university. Bilingual city with rich culture and world-class education.'
),
-- Additional US Universities
(
  gen_random_uuid(),
  'California Institute of Technology',
  'Caltech',
  'USA',
  'Pasadena',
  'Pasadena, CA',
  6,
  '[
    {"name": "Physics", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Chemistry", "level": "undergraduate"},
    {"name": "Astronomy", "level": "undergraduate"}
  ]'::jsonb,
  52000,
  72000,
  'USD',
  6.40,
  'https://www.caltech.edu',
  'Small but mighty powerhouse of scientific innovation. Elite STEM education with exceptional faculty-to-student ratio.'
),
(
  gen_random_uuid(),
  'University of Chicago',
  'UChicago',
  'USA',
  'Chicago',
  'Chicago, IL',
  15,
  '[
    {"name": "Economics", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Social Sciences", "level": "undergraduate"}
  ]'::jsonb,
  58000,
  78000,
  'USD',
  7.20,
  'https://www.uchicago.edu',
  'Where rigorous inquiry meets intellectual freedom. Home to more Nobel laureates than any other institution.'
),
(
  gen_random_uuid(),
  'University of Pennsylvania',
  'UPenn',
  'USA',
  'Philadelphia',
  'Philadelphia, PA',
  13,
  '[
    {"name": "Business", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Liberal Arts", "level": "undergraduate"}
  ]'::jsonb,
  56000,
  76000,
  'USD',
  8.40,
  'https://www.upenn.edu',
  'Ivy League university with world-renowned Wharton School of Business. Innovation hub in historic Philadelphia.'
),
(
  gen_random_uuid(),
  'Cornell University',
  'Cornell',
  'USA',
  'Ithaca',
  'Ithaca, NY',
  20,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Hotel Management", "level": "undergraduate"},
    {"name": "Agriculture", "level": "undergraduate"},
    {"name": "Architecture", "level": "undergraduate"}
  ]'::jsonb,
  55000,
  75000,
  'USD',
  10.60,
  'https://www.cornell.edu',
  'Any person, any study - most diverse Ivy League university. Stunning campus with comprehensive programs.'
),
(
  gen_random_uuid(),
  'University of Michigan',
  'UMich',
  'USA',
  'Ann Arbor',
  'Ann Arbor, MI',
  23,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"}
  ]'::jsonb,
  32000,
  52000,
  'USD',
  23.00,
  'https://www.umich.edu',
  'Top-ranked public research university with vibrant campus life. Excellence across all disciplines.'
),
(
  gen_random_uuid(),
  'Northwestern University',
  'Northwestern',
  'USA',
  'Evanston',
  'Evanston, IL',
  24,
  '[
    {"name": "Journalism", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Communications", "level": "undergraduate"}
  ]'::jsonb,
  58000,
  78000,
  'USD',
  9.30,
  'https://www.northwestern.edu',
  'Located near Chicago, combining academic excellence with practical experience. Leaders in journalism and communications.'
),
(
  gen_random_uuid(),
  'Duke University',
  'Duke',
  'USA',
  'Durham',
  'Durham, NC',
  25,
  '[
    {"name": "Business", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Public Policy", "level": "undergraduate"}
  ]'::jsonb,
  57000,
  77000,
  'USD',
  8.90,
  'https://www.duke.edu',
  'Southern Ivy with beautiful Gothic campus. Strong in research and Division I athletics.'
),
(
  gen_random_uuid(),
  'New York University',
  'NYU',
  'USA',
  'New York',
  'New York, NY',
  38,
  '[
    {"name": "Business", "level": "undergraduate"},
    {"name": "Arts", "level": "undergraduate"},
    {"name": "Film", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"}
  ]'::jsonb,
  54000,
  74000,
  'USD',
  16.20,
  'https://www.nyu.edu',
  'Global university in the heart of Manhattan. Unparalleled access to arts, culture, and business opportunities.'
),
(
  gen_random_uuid(),
  'University of California, Los Angeles',
  'UCLA',
  'USA',
  'Los Angeles',
  'Los Angeles, CA',
  44,
  '[
    {"name": "Film", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Life Sciences", "level": "undergraduate"}
  ]'::jsonb,
  35000,
  55000,
  'USD',
  12.30,
  'https://www.ucla.edu',
  'Premier public university in sunny Los Angeles. Excellence in academics and athletics near Hollywood.'
),
(
  gen_random_uuid(),
  'University of Texas at Austin',
  'UT Austin',
  'USA',
  'Austin',
  'Austin, TX',
  67,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Liberal Arts", "level": "undergraduate"}
  ]'::jsonb,
  28000,
  48000,
  'USD',
  31.00,
  'https://www.utexas.edu',
  'Flagship university in vibrant tech hub. Strong engineering and business programs with great value.'
),
-- Additional UK Universities
(
  gen_random_uuid(),
  'University College London',
  'UCL',
  'UK',
  'London',
  'London, England',
  8,
  '[
    {"name": "Architecture", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"}
  ]'::jsonb,
  28000,
  38000,
  'GBP',
  13.40,
  'https://www.ucl.ac.uk',
  'London''s global university with radical thinking since 1826. First in England to admit students of any religion.'
),
(
  gen_random_uuid(),
  'University of Edinburgh',
  'Edinburgh',
  'UK',
  'Edinburgh',
  'Edinburgh, Scotland',
  22,
  '[
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Arts", "level": "undergraduate"}
  ]'::jsonb,
  24000,
  34000,
  'GBP',
  10.50,
  'https://www.ed.ac.uk',
  'Historic Scottish institution in beautiful capital city. Strong research heritage and vibrant student life.'
),
(
  gen_random_uuid(),
  'University of Manchester',
  'Manchester',
  'UK',
  'Manchester',
  'Manchester, England',
  27,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"}
  ]'::jsonb,
  22000,
  32000,
  'GBP',
  12.00,
  'https://www.manchester.ac.uk',
  'Largest single-site university in the UK. Birthplace of the computer and home to groundbreaking research.'
),
(
  gen_random_uuid(),
  'King''s College London',
  'KCL',
  'UK',
  'London',
  'London, England',
  35,
  '[
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Humanities", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"}
  ]'::jsonb,
  26000,
  36000,
  'GBP',
  13.00,
  'https://www.kcl.ac.uk',
  'Prestigious London university with royal charter. Excellence in health sciences and humanities.'
),
(
  gen_random_uuid(),
  'London School of Economics',
  'LSE',
  'UK',
  'London',
  'London, England',
  45,
  '[
    {"name": "Economics", "level": "undergraduate"},
    {"name": "Political Science", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Sociology", "level": "undergraduate"}
  ]'::jsonb,
  24000,
  34000,
  'GBP',
  8.90,
  'https://www.lse.ac.uk',
  'World-leading social science institution. Produces global leaders in politics, business, and policy.'
),
-- Additional Canadian Universities
(
  gen_random_uuid(),
  'University of Waterloo',
  'Waterloo',
  'Canada',
  'Waterloo',
  'Waterloo, ON',
  149,
  '[
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Mathematics", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"}
  ]'::jsonb,
  38000,
  58000,
  'CAD',
  53.00,
  'https://www.uwaterloo.ca',
  'Canada''s most innovative university with leading co-op program. Top-ranked for computer science and engineering.'
),
(
  gen_random_uuid(),
  'McMaster University',
  'McMaster',
  'Canada',
  'Hamilton',
  'Hamilton, ON',
  152,
  '[
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"}
  ]'::jsonb,
  32000,
  52000,
  'CAD',
  58.00,
  'https://www.mcmaster.ca',
  'Research-intensive university known for health sciences innovation. Problem-based learning pioneer.'
),
(
  gen_random_uuid(),
  'University of Alberta',
  'UAlberta',
  'Canada',
  'Edmonton',
  'Edmonton, AB',
  126,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"}
  ]'::jsonb,
  30000,
  50000,
  'CAD',
  58.00,
  'https://www.ualberta.ca',
  'Leading research university in Western Canada. Strong in AI, medicine, and natural resources.'
),
-- Australian Universities
(
  gen_random_uuid(),
  'Australian National University',
  'ANU',
  'Australia',
  'Canberra',
  'Canberra, ACT',
  30,
  '[
    {"name": "Political Science", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"}
  ]'::jsonb,
  35000,
  45000,
  'AUD',
  35.00,
  'https://www.anu.edu.au',
  'Australia''s national university located in the capital. Exceptional research and connection to government.'
),
(
  gen_random_uuid(),
  'University of Melbourne',
  'Melbourne',
  'Australia',
  'Melbourne',
  'Melbourne, VIC',
  33,
  '[
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"}
  ]'::jsonb,
  38000,
  48000,
  'AUD',
  30.00,
  'https://www.unimelb.edu.au',
  'Australia''s top-ranked university in a vibrant cultural city. World-class research and teaching excellence.'
),
(
  gen_random_uuid(),
  'University of Sydney',
  'Sydney',
  'Australia',
  'Sydney',
  'Sydney, NSW',
  41,
  '[
    {"name": "Business", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"}
  ]'::jsonb,
  36000,
  46000,
  'AUD',
  30.00,
  'https://www.sydney.edu.au',
  'Australia''s oldest university with stunning sandstone campus. Leading research in iconic harbor city.'
),
(
  gen_random_uuid(),
  'University of New South Wales',
  'UNSW',
  'Australia',
  'Sydney',
  'Sydney, NSW',
  43,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"}
  ]'::jsonb,
  37000,
  47000,
  'AUD',
  32.00,
  'https://www.unsw.edu.au',
  'Leading Australian university for engineering and innovation. Strong industry connections and research impact.'
),
-- Asian Universities
(
  gen_random_uuid(),
  'National University of Singapore',
  'NUS',
  'Singapore',
  'Singapore',
  'Singapore',
  11,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"}
  ]'::jsonb,
  25000,
  35000,
  'SGD',
  5.00,
  'https://www.nus.edu.sg',
  'Asia''s leading global university. Excellence in research and education at the heart of Asia.'
),
(
  gen_random_uuid(),
  'Nanyang Technological University',
  'NTU',
  'Singapore',
  'Singapore',
  'Singapore',
  26,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Communications", "level": "undergraduate"}
  ]'::jsonb,
  24000,
  34000,
  'SGD',
  10.00,
  'https://www.ntu.edu.sg',
  'Young and research-intensive university. One of the world''s fastest-rising universities.'
),
(
  gen_random_uuid(),
  'University of Tokyo',
  'UTokyo',
  'Japan',
  'Tokyo',
  'Tokyo',
  23,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Law", "level": "undergraduate"}
  ]'::jsonb,
  5000,
  8000,
  'JPY',
  35.00,
  'https://www.u-tokyo.ac.jp',
  'Japan''s most prestigious university. Leading research in science, technology, and traditional disciplines.'
),
(
  gen_random_uuid(),
  'Tsinghua University',
  'Tsinghua',
  'China',
  'Beijing',
  'Beijing',
  17,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"}
  ]'::jsonb,
  5000,
  7000,
  'CNY',
  15.00,
  'https://www.tsinghua.edu.cn',
  'China''s top engineering and technology university. Premier institution producing global leaders.'
),
(
  gen_random_uuid(),
  'Peking University',
  'PKU',
  'China',
  'Beijing',
  'Beijing',
  18,
  '[
    {"name": "Law", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Humanities", "level": "undergraduate"}
  ]'::jsonb,
  5000,
  7000,
  'CNY',
  15.00,
  'https://www.pku.edu.cn',
  'China''s oldest modern university. Excellence in humanities, social sciences, and natural sciences.'
),
(
  gen_random_uuid(),
  'Hong Kong University of Science and Technology',
  'HKUST',
  'Hong Kong',
  'Hong Kong',
  'Hong Kong',
  47,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Technology", "level": "undergraduate"}
  ]'::jsonb,
  18000,
  25000,
  'HKD',
  15.00,
  'https://www.ust.hk',
  'Young and dynamic university focused on science and technology. Gateway between East and West.'
),
-- European Universities
(
  gen_random_uuid(),
  'ETH Zurich',
  'ETH',
  'Switzerland',
  'Zurich',
  'Zurich',
  7,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Physics", "level": "undergraduate"},
    {"name": "Mathematics", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"}
  ]'::jsonb,
  1500,
  2000,
  'CHF',
  27.00,
  'https://www.ethz.ch',
  'Switzerland''s premier science and technology university. Albert Einstein''s alma mater with world-class research.'
),
(
  gen_random_uuid(),
  'Technical University of Munich',
  'TUM',
  'Germany',
  'Munich',
  'Munich',
  50,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Computer Science", "level": "undergraduate"},
    {"name": "Business", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"}
  ]'::jsonb,
  0,
  500,
  'EUR',
  25.00,
  'https://www.tum.de',
  'Germany''s top technical university. Excellence in engineering with minimal tuition fees.'
),
(
  gen_random_uuid(),
  'Sorbonne University',
  'Sorbonne',
  'France',
  'Paris',
  'Paris',
  60,
  '[
    {"name": "Arts", "level": "undergraduate"},
    {"name": "Science", "level": "undergraduate"},
    {"name": "Medicine", "level": "undergraduate"},
    {"name": "Engineering", "level": "undergraduate"}
  ]'::jsonb,
  200,
  600,
  'EUR',
  15.00,
  'https://www.sorbonne-universite.fr',
  'Historic Parisian university with 800-year legacy. Excellence in arts, sciences, and medicine.'
),
(
  gen_random_uuid(),
  'Delft University of Technology',
  'TU Delft',
  'Netherlands',
  'Delft',
  'Delft',
  57,
  '[
    {"name": "Engineering", "level": "undergraduate"},
    {"name": "Architecture", "level": "undergraduate"},
    {"name": "Technology", "level": "undergraduate"},
    {"name": "Applied Sciences", "level": "undergraduate"}
  ]'::jsonb,
  2500,
  15000,
  'EUR',
  30.00,
  'https://www.tudelft.nl',
  'Netherlands'' oldest and largest technical university. Leader in engineering and applied sciences.'
);
