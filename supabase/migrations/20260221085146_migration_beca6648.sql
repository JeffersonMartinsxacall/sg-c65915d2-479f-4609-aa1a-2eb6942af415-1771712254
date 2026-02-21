ALTER TABLE restaurants
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS is_open BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS delivery_time_min INTEGER DEFAULT 30,
ADD COLUMN IF NOT EXISTS delivery_time_max INTEGER DEFAULT 45,
ADD COLUMN IF NOT EXISTS rating_count INTEGER DEFAULT 0;

-- Atualizar dados existentes para evitar nulls
UPDATE restaurants SET 
  is_open = true,
  delivery_time_min = 30,
  delivery_time_max = 45,
  rating_count = total_reviews
WHERE delivery_time_min IS NULL;