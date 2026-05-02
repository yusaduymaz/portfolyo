-- ============================================
-- SUPABASE DATABASE SCHEMA
-- Portfolio - Muhammed Yusa Duymaz
-- ============================================
-- Bu SQL'i Supabase Dashboard > SQL Editor'de calistirin.
-- Tablolar, RLS politikalari, storage ve ornek veriyi icerir.
-- ============================================


-- ============================================
-- STORAGE BUCKET (Gorsel Yuklemeleri)
-- ============================================
-- 'portfolio-images' adinda public bir bucket olusturur.
-- Supabase Dashboard > Storage > New Bucket ile de olusturabilirsiniz.

INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true)
ON CONFLICT (id) DO NOTHING;

-- Herkes goruntuleyebilir (public bucket)
CREATE POLICY "Public read portfolio images"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio-images');

-- Sadece giris yapmis kullanici yukleyebilir
CREATE POLICY "Admin upload portfolio images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');

-- Sadece giris yapmis kullanici guncelleyebilir
CREATE POLICY "Admin update portfolio images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');

-- Sadece giris yapmis kullanici silebilir
CREATE POLICY "Admin delete portfolio images"
ON storage.objects FOR DELETE
USING (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');


-- =============================================
-- 1. TBL_FIRST (Ana Sayfa / Hero Icerigi)
-- =============================================
-- Tek satirlik kayit - hero section'daki icerik
CREATE TABLE IF NOT EXISTS tbl_first (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    website_title   TEXT,          -- Tarayici sekmesi basligi
    nav_title       TEXT,          -- Navbar'da gorunen ad
    title           TEXT NOT NULL, -- Ana baslik (orn: Senior Frontend Developer)
    subtitle        TEXT,          -- Alt baslik 1
    subtitle2       TEXT,          -- Alt baslik 2
    description     TEXT,          -- Kisa tanitim metni
    image_url       TEXT,          -- Profil / hero gorseli URL
    cv_url          TEXT,          -- CV indirme linki
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 2. TBL_ABOUTS (Hakkimda Ana Metin)
-- =============================================
-- Tek satirlik kayit - hakkimda bolumu
CREATE TABLE IF NOT EXISTS tbl_abouts (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title           TEXT NOT NULL,   -- Baslik (orn: Muhammed Yusa Duymaz)
    sub_title       TEXT,            -- Alt baslik (orn: Full Stack Developer & AI Engineer)
    description     TEXT,            -- Hakkinda ana metin
    description2    TEXT,            -- Ek aciklama metni
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 3. TBL_ABOUTS_CARDS (Hakkimda Istatistik Kartlari)
-- =============================================
-- Birden fazla kart: "15+ Proje", "Full Stack", "Data&AI" vb.
CREATE TABLE IF NOT EXISTS tbl_abouts_cards (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    card_icon       TEXT,            -- Font Awesome class (orn: fa-solid fa-code)
    card_baslik     TEXT NOT NULL,   -- Kart basligi (orn: 15+)
    card_alt_baslik TEXT,            -- Kart alt basligi (orn: Tamamlanan Proje)
    card_alt_baslik2 TEXT,           -- Ikinci alt baslik (orn: Web & AI)
    sort_order      INT DEFAULT 0,  -- Siralama
    created_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 4. TBL_EXPERTISE_CARDS (Uzmanlik Kartlari)
-- =============================================
-- Ust kategori kartlari: Full Stack Developer, Data Scientist vb.
CREATE TABLE IF NOT EXISTS tbl_expertise_cards (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title           TEXT NOT NULL,   -- Kart basligi
    subtitle        TEXT,            -- Alt baslik
    tag             TEXT,            -- Etiket (orn: Olceklenebilir Web Mimarileri)
    icon_class1     TEXT,            -- Birinci ikon class
    icon_class2     TEXT,            -- Ikinci ikon class
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 5. TBL_EXPERTISE_ITEMS (Uzmanlik Maddeleri)
-- =============================================
-- Her bir expertise card'a bagli maddeler
CREATE TABLE IF NOT EXISTS tbl_expertise_items (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    card_id         BIGINT NOT NULL REFERENCES tbl_expertise_cards(id) ON DELETE CASCADE,
    icon_class      TEXT,            -- Font Awesome class
    title           TEXT NOT NULL,   -- Madde basligi (orn: Modern Frontend)
    description     TEXT,            -- Aciklama metni
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 6. TBL_CERTIFICATES (Sertifikalar)
-- =============================================
CREATE TABLE IF NOT EXISTS tbl_certificates (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title           TEXT NOT NULL,   -- Sertifika adi
    institution     TEXT,            -- Kurum (orn: Udemy, Coursera)
    date            TEXT,            -- Tarih (orn: Aralik 2024)
    certificate_link TEXT,           -- Sertifika URL
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 7. TBL_PROJECTS (Projeler)
-- =============================================
CREATE TABLE IF NOT EXISTS tbl_projects (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title           TEXT NOT NULL,   -- Proje adi
    description     TEXT,            -- Proje aciklamasi
    image_url       TEXT,            -- Proje gorseli URL
    github_url      TEXT,            -- GitHub linki
    demo_url        TEXT,            -- Canli demo linki
    tech_stack      TEXT,            -- Teknoloji yigini (virgullu)
    status          TEXT DEFAULT 'active' CHECK (status IN ('active', 'soon', 'archived')),
    created_date    DATE DEFAULT CURRENT_DATE,
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 8. TBL_MESSAGES (Iletisim Formu Mesajlari)
-- =============================================
CREATE TABLE IF NOT EXISTS tbl_messages (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name       TEXT NOT NULL,
    email           TEXT NOT NULL,
    subject         TEXT,
    content         TEXT,
    is_read         BOOLEAN DEFAULT FALSE,
    sent_date       TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 9. TBL_SOCIAL_LINKS (Sosyal Medya Linkleri)
-- =============================================
CREATE TABLE IF NOT EXISTS tbl_social_links (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    platform        TEXT NOT NULL,   -- orn: LinkedIn, GitHub, Twitter
    url             TEXT NOT NULL,   -- Profil URL
    icon_class      TEXT,            -- Font Awesome class (orn: fab fa-linkedin-in)
    sort_order      INT DEFAULT 0,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- 10. TBL_CONTACT_INFO (Iletisim Bilgileri)
-- =============================================
CREATE TABLE IF NOT EXISTS tbl_contact_info (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type            TEXT NOT NULL,   -- orn: email, phone, location
    title           TEXT,            -- Gorsel baslik
    value           TEXT NOT NULL,   -- Deger (orn: yusaduymazz@gmail.com)
    link            TEXT,            -- Tiklanabilir link
    icon_class      TEXT,            -- Font Awesome class
    sort_order      INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
-- Herkes okuyabilir (portfolio public), sadece auth kullanicilar yazabilir.

-- Tum tablolarda RLS'i aktif et
ALTER TABLE tbl_first ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_abouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_abouts_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_expertise_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_expertise_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE tbl_contact_info ENABLE ROW LEVEL SECURITY;

-- ─── PUBLIC READ (herkes okuyabilir) ────────────────────────
-- Portfolio icerik tablolari - ziyaretciler gorebilmeli
CREATE POLICY "Public read tbl_first" ON tbl_first
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_abouts" ON tbl_abouts
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_abouts_cards" ON tbl_abouts_cards
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_expertise_cards" ON tbl_expertise_cards
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_expertise_items" ON tbl_expertise_items
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_certificates" ON tbl_certificates
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_projects" ON tbl_projects
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_social_links" ON tbl_social_links
    FOR SELECT USING (true);

CREATE POLICY "Public read tbl_contact_info" ON tbl_contact_info
    FOR SELECT USING (true);

-- ─── PUBLIC INSERT (iletisim formu) ─────────────────────────
-- Ziyaretciler mesaj gonderebilmeli
CREATE POLICY "Public insert tbl_messages" ON tbl_messages
    FOR INSERT WITH CHECK (true);

-- ─── ADMIN READ MESSAGES ────────────────────────────────────
-- Sadece giris yapmis admin mesajlari okuyabilir
CREATE POLICY "Admin read tbl_messages" ON tbl_messages
    FOR SELECT USING (auth.role() = 'authenticated');

-- ─── ADMIN FULL ACCESS (giris yapmis kullanici) ─────────────
-- Admin tum icerik tablolarinda INSERT, UPDATE, DELETE yapabilir

-- tbl_first
CREATE POLICY "Admin manage tbl_first" ON tbl_first
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_abouts
CREATE POLICY "Admin manage tbl_abouts" ON tbl_abouts
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_abouts_cards
CREATE POLICY "Admin manage tbl_abouts_cards" ON tbl_abouts_cards
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_expertise_cards
CREATE POLICY "Admin manage tbl_expertise_cards" ON tbl_expertise_cards
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_expertise_items
CREATE POLICY "Admin manage tbl_expertise_items" ON tbl_expertise_items
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_certificates
CREATE POLICY "Admin manage tbl_certificates" ON tbl_certificates
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_projects
CREATE POLICY "Admin manage tbl_projects" ON tbl_projects
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_messages (admin update/delete)
CREATE POLICY "Admin manage tbl_messages" ON tbl_messages
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_social_links
CREATE POLICY "Admin manage tbl_social_links" ON tbl_social_links
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- tbl_contact_info
CREATE POLICY "Admin manage tbl_contact_info" ON tbl_contact_info
    FOR ALL USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');


-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
-- Otomatik olarak updated_at alanini gunceller
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_tbl_first
    BEFORE UPDATE ON tbl_first
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at_tbl_abouts
    BEFORE UPDATE ON tbl_abouts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_updated_at_tbl_projects
    BEFORE UPDATE ON tbl_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================
-- ORNEK VERILER (SEED DATA)
-- ============================================
-- Mevcut sitenizin iceriginden alinmistir.
-- Ihtiyaca gore duzenleyebilirsiniz.

-- Hero Section
INSERT INTO tbl_first (website_title, nav_title, title, subtitle, subtitle2, description, image_url)
VALUES (
    'Muhammed Yusa Duymaz - FullStack Developer & Data Analyst',
    'Muhammed Yusa Duymaz',
    'Software Developer',
    'FullStack Developer / Data Analyst',
    NULL,
    'Modern web cozumleri ve kullanici deneyimi odakli projeler gelistiriyorum.',
    'assets/img/about_image.png'
);

-- Hakkimda
INSERT INTO tbl_abouts (title, sub_title, description, description2)
VALUES (
    'Muhammed Yusa Duymaz',
    'Full Stack Developer & AI Engineer',
    'Modern web teknolojilerini veri bilimiyle harmanlayan bir yazilim muhendisiyim. .Net Core ile kurumsal olcekte guvenli backend mimarileri tasarlarken, React ekosistemiyle performansi yuksek kullanici arayuzleri gelistiriyorum.',
    'Sadece kod yazmiyorum, sistemlere akil katiyorum. Python ve Yapay Zeka (LLM/RAG) yetkinliklerimle, veriyi anlamli icgorulere donusturen akilli cozumler uretiyorum.'
);

-- Hakkimda Kartlari
INSERT INTO tbl_abouts_cards (card_icon, card_baslik, card_alt_baslik, card_alt_baslik2, sort_order) VALUES
    ('fas fa-project-diagram', '15+', 'Tamamlanan Proje', 'Web & AI', 1),
    ('fas fa-code-branch', 'Full Stack', 'Yetkinlik', '.Net Core,Html,Css,Js,Bootstrap,React', 2),
    ('fas fa-users', 'Data&Ai', 'Yetkinlik', 'Excel,Sql,PowerBI,Tableau,Python', 3);

-- Uzmanlik Kartlari
INSERT INTO tbl_expertise_cards (title, subtitle, tag, icon_class1, icon_class2, sort_order) VALUES
    ('Full Stack Developer', '.Net Core', 'Olceklenebilir Web Mimarileri', 'fas fa-code', 'fab fa-react', 1),
    ('Data Scientist & AI Engineer', 'Python & AI', 'Veriden Degere & Yapay Zeka Cozumleri', 'fab fa-python', 'fas fa-brain', 2);

-- Uzmanlik Maddeleri - Full Stack (card_id = 1)
INSERT INTO tbl_expertise_items (card_id, icon_class, title, description, sort_order) VALUES
    (1, 'fab fa-react', 'Modern Frontend', 'React.js ile moduler (Component-Based) mimari ve ES6+ JavaScript standartlarina uygun kodlama.', 1),
    (1, 'fab fa-java', 'Kurumsal Backend', 'ASP.NET Core ile Dependency Injection ve Middleware yapilarinda olceklenebilir RESTful Web API mimarileri.', 2),
    (1, 'fas fa-database', 'Veritabani & ORM', 'PostgreSQL veya MSSQL uzerinde Entity Framework Core ile Code-First yaklasimi.', 3),
    (1, 'fas fa-shield-alt', 'Guvenlik', 'ASP.NET Core Identity ve JWT entegrasyonu ile Claims-tabanli kimlik dogrulama.', 4),
    (1, 'fas fa-cogs', 'Muhendislik Standartlari', 'OOP, SOLID prensipleri ve Agile/Scrum metodolojileri ile test edilebilir, temiz kod uretimi.', 5);

-- Uzmanlik Maddeleri - Data Science (card_id = 2)
INSERT INTO tbl_expertise_items (card_id, icon_class, title, description, sort_order) VALUES
    (2, 'fab fa-python', 'Veri Analizi', 'Python (Pandas, NumPy) ile karmasik veri setlerini temizleme, isleme ve istatistiksel analiz.', 1),
    (2, 'fas fa-chart-line', 'Veri Gorsellestirme', 'SQL ve Excel ile veri isleme, Power BI ile dinamik raporlar ve Dashboard olusturma.', 2),
    (2, 'fas fa-cloud', 'Veritabani & Big Data', 'Ileri seviye SQL sorgulama ve Google BigQuery ile buyuk veri ambari yonetimi.', 3),
    (2, 'fas fa-chart-line', 'Makine Ogrenmesi (ML)', 'Scikit-learn ve TensorFlow ile ML modelleri gelistirme.', 4),
    (2, 'fas fa-robot', 'Derin Ogrenme & LLM', 'LLM ve RAG mimarileri ile akilli cozumler uretme.', 5),
    (2, 'fab fa-docker', 'MLOps & Deployment', 'Model deployment ve CI/CD surecleri yonetimi.', 6);

-- Sertifikalar
INSERT INTO tbl_certificates (title, institution, date, certificate_link, sort_order) VALUES
    ('Ileri Seviye Python', 'BTK Akademi', 'Aralik 2024', '#', 1),
    ('FullStack Web Gelistirme Kursu', 'Udemy', 'Kasim 2024', '#', 2),
    ('Ileri Seviye SQL Veritabani Yonetimi', 'Coursera', 'Ekim 2024', '#', 3),
    ('Ileri Seviye C# Programlama', 'Udemy', 'Ekim 2025', '#', 4),
    ('Adim Adim Katmanli Mimari ve EF Core', 'Udemy', 'Kasim 2025', '#', 5),
    ('TensorFlow ve Veri Bilimi', 'BTK Akademi', 'Aralik 2025', '#', 6),
    ('Makine Ogrenmesi', 'BTK Akademi', 'Aralik 2025', '#', 7);

-- Projeler
INSERT INTO tbl_projects (title, description, image_url, github_url, demo_url, tech_stack, status, sort_order) VALUES
    (
        'E-Ticaret Platformu',
        'Kullanicilarin urunleri gorebilecegi, sepet islemleri yapabilecegi ve odeme gerceklestirebilecegi modern bir e-ticaret platformu.',
        'assets/img/eticarett.png',
        '#',
        '#',
        'React,.Net Core,Mssql,HTML,CSS,JavaScript',
        'soon',
        1
    ),
    (
        'Dynamic Cv Website',
        'Dinamik icerik yonetimi, moduler yapi, admin panel entegrasyonu ve modern arayuz yaklasimiyla uctan uca tasarlanmis bir web uygulamasi.',
        'assets/img/dynamiccv.jpg',
        '#',
        'https://mydtech.com.tr/',
        '.Net Core,Bootstrap,MSSQL,HTML5,CSS,JavaScript',
        'active',
        2
    ),
    (
        'AcasHub',
        'Acashub.com un on yuz gelistirme sureclerini yoneterek, estetik ve islevsel bir kullanici arayuzu tasarladim.',
        'assets/img/acashub.webp',
        '#',
        'https://www.acashub.com/',
        'HTML5,CSS3,JavaScript',
        'active',
        3
    );

-- Sosyal Medya Linkleri
INSERT INTO tbl_social_links (platform, url, icon_class, sort_order) VALUES
    ('LinkedIn', 'https://linkedin.com/in/yusaduymazz', 'fab fa-linkedin-in', 1),
    ('GitHub', 'https://github.com/yusaduymaz', 'fab fa-github', 2),
    ('Twitter', 'https://twitter.com/myusaduymaz', 'fab fa-x-twitter', 3);

-- Iletisim Bilgileri
INSERT INTO tbl_contact_info (type, title, value, link, icon_class, sort_order) VALUES
    ('email', 'E-posta', 'yusaduymazz@gmail.com', 'mailto:yusaduymazz@gmail.com', 'fas fa-envelope', 1),
    ('location', 'Konum', 'Istanbul, Turkiye', 'https://maps.google.com', 'fas fa-map-marker-alt', 2);


-- ============================================
-- BITTI!
-- ============================================
-- Siradaki adimlar:
-- 1. Supabase Dashboard > Authentication > Users > Add User
--    ile admin hesabi olusturun (email + sifre).
-- 2. supabase.js dosyasindaki SUPABASE_URL ve SUPABASE_ANON_KEY
--    degerlerini kendi projenizin bilgileriyle degistirin.
-- 3. Login sayfasindan admin hesabiyla giris yapin.
