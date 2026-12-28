-- YALNIZ 1-on-kontrol.sql'de eksik çıkan sütunlar için. Hepsi boş (NULL) eklenir, var olan satır değişmez.
-- Var olan sütunda "duplicate column name" hatası verir ve hiçbir şey değiştirmez; bu yüzden satırlar tek tek çalıştırılır.
ALTER TABLE soru ADD COLUMN kaynak TEXT;
ALTER TABLE soru ADD COLUMN rk INTEGER;
ALTER TABLE soru ADD COLUMN h TEXT;
ALTER TABLE soru ADD COLUMN govde TEXT;
ALTER TABLE soru ADD COLUMN a INTEGER;
ALTER TABLE soru ADD COLUMN x TEXT;
ALTER TABLE soru ADD COLUMN grup TEXT;
ALTER TABLE soru ADD COLUMN kopya_of TEXT;
ALTER TABLE soru ADD COLUMN onay TEXT;
