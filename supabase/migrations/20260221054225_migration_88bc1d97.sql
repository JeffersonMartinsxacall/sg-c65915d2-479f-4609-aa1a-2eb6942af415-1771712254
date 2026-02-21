-- Create ENUM types for better type safety
CREATE TYPE user_role AS ENUM ('admin', 'city_manager', 'user', 'service_provider');
CREATE TYPE service_type AS ENUM ('ride_car', 'ride_moto', 'food', 'ecommerce', 'grocery', 'pharmacy', 'parcel', 'on_demand_service', 'vehicle_sale', 'vehicle_rent', 'property_sale', 'property_rent');
CREATE TYPE ride_status AS ENUM ('requested', 'accepted', 'in_progress', 'completed', 'cancelled');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'in_delivery', 'delivered', 'cancelled');
CREATE TYPE vehicle_type AS ENUM ('car', 'motorcycle', 'bicycle', 'scooter');
CREATE TYPE property_type AS ENUM ('house', 'apartment', 'commercial', 'land');

-- Update profiles table with role and city
ALTER TABLE profiles ADD COLUMN role user_role DEFAULT 'user';
ALTER TABLE profiles ADD COLUMN phone text;
ALTER TABLE profiles ADD COLUMN city_id uuid;
ALTER TABLE profiles ADD COLUMN is_active boolean DEFAULT true;
ALTER TABLE profiles ADD COLUMN rating numeric(3,2) DEFAULT 5.00;
ALTER TABLE profiles ADD COLUMN total_ratings integer DEFAULT 0;

-- Cities table (for franchise management)
CREATE TABLE cities (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  state text NOT NULL,
  country text NOT NULL DEFAULT 'Brazil',
  is_active boolean DEFAULT true,
  city_manager_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  commission_rate numeric(5,2) DEFAULT 10.00,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Restaurants/Food establishments
CREATE TABLE restaurants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  image_url text,
  address text NOT NULL,
  latitude numeric(10,8),
  longitude numeric(11,8),
  category text,
  rating numeric(3,2) DEFAULT 5.00,
  delivery_time text DEFAULT '30-45 min',
  delivery_fee numeric(10,2) DEFAULT 5.00,
  minimum_order numeric(10,2) DEFAULT 0.00,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Menu items
CREATE TABLE menu_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  image_url text,
  price numeric(10,2) NOT NULL,
  category text,
  is_available boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- E-commerce stores
CREATE TABLE stores (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  image_url text,
  category text,
  rating numeric(3,2) DEFAULT 5.00,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Products (for e-commerce, grocery, pharmacy)
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  service_type service_type NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  price numeric(10,2) NOT NULL,
  stock integer DEFAULT 0,
  category text,
  is_available boolean DEFAULT true,
  requires_prescription boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Service providers (for on-demand services)
CREATE TABLE service_providers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  service_category text NOT NULL,
  description text,
  hourly_rate numeric(10,2),
  is_verified boolean DEFAULT false,
  is_available boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Vehicles (for ride services and vehicle marketplace)
CREATE TABLE vehicles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id uuid REFERENCES cities(id) ON DELETE CASCADE,
  vehicle_type vehicle_type NOT NULL,
  brand text NOT NULL,
  model text NOT NULL,
  year integer NOT NULL,
  color text,
  license_plate text,
  image_url text,
  is_for_ride_service boolean DEFAULT false,
  is_for_sale boolean DEFAULT false,
  is_for_rent boolean DEFAULT false,
  sale_price numeric(12,2),
  rent_price_daily numeric(10,2),
  mileage integer,
  is_available boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Properties (real estate)
CREATE TABLE properties (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  property_type property_type NOT NULL,
  title text NOT NULL,
  description text,
  address text NOT NULL,
  latitude numeric(10,8),
  longitude numeric(11,8),
  bedrooms integer,
  bathrooms integer,
  area_sqm numeric(10,2),
  is_for_sale boolean DEFAULT false,
  is_for_rent boolean DEFAULT false,
  sale_price numeric(12,2),
  rent_price_monthly numeric(10,2),
  image_urls text[],
  amenities text[],
  is_available boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Ride requests
CREATE TABLE rides (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  driver_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  vehicle_type vehicle_type NOT NULL,
  pickup_address text NOT NULL,
  pickup_latitude numeric(10,8),
  pickup_longitude numeric(11,8),
  dropoff_address text NOT NULL,
  dropoff_latitude numeric(10,8),
  dropoff_longitude numeric(11,8),
  estimated_distance numeric(10,2),
  estimated_duration integer,
  estimated_price numeric(10,2),
  final_price numeric(10,2),
  status ride_status DEFAULT 'requested',
  payment_method text DEFAULT 'cash',
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  accepted_at timestamp with time zone,
  completed_at timestamp with time zone
);

-- Orders (food, e-commerce, grocery, pharmacy, parcel)
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  driver_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  service_type service_type NOT NULL,
  restaurant_id uuid REFERENCES restaurants(id) ON DELETE SET NULL,
  store_id uuid REFERENCES stores(id) ON DELETE SET NULL,
  delivery_address text NOT NULL,
  delivery_latitude numeric(10,8),
  delivery_longitude numeric(11,8),
  subtotal numeric(10,2) NOT NULL,
  delivery_fee numeric(10,2) DEFAULT 0.00,
  service_fee numeric(10,2) DEFAULT 0.00,
  total numeric(10,2) NOT NULL,
  status order_status DEFAULT 'pending',
  payment_method text DEFAULT 'cash',
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  confirmed_at timestamp with time zone,
  delivered_at timestamp with time zone
);

-- Order items
CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id uuid REFERENCES menu_items(id) ON DELETE SET NULL,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  price numeric(10,2) NOT NULL,
  notes text,
  created_at timestamp with time zone DEFAULT now()
);

-- Service bookings (on-demand services)
CREATE TABLE service_bookings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  city_id uuid NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  service_category text NOT NULL,
  description text NOT NULL,
  address text NOT NULL,
  scheduled_date timestamp with time zone NOT NULL,
  estimated_duration integer,
  estimated_price numeric(10,2),
  final_price numeric(10,2),
  status order_status DEFAULT 'pending',
  payment_method text DEFAULT 'cash',
  created_at timestamp with time zone DEFAULT now(),
  completed_at timestamp with time zone
);

-- Ratings and reviews
CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reviewee_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  restaurant_id uuid REFERENCES restaurants(id) ON DELETE CASCADE,
  store_id uuid REFERENCES stores(id) ON DELETE CASCADE,
  ride_id uuid REFERENCES rides(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  service_booking_id uuid REFERENCES service_bookings(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamp with time zone DEFAULT now()
);

-- Transactions (for accounting)
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id uuid REFERENCES cities(id) ON DELETE CASCADE,
  ride_id uuid REFERENCES rides(id) ON DELETE SET NULL,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  service_booking_id uuid REFERENCES service_bookings(id) ON DELETE SET NULL,
  amount numeric(10,2) NOT NULL,
  commission numeric(10,2) DEFAULT 0.00,
  payment_method text NOT NULL,
  status text DEFAULT 'completed',
  description text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_city ON profiles(city_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_restaurants_city ON restaurants(city_id);
CREATE INDEX idx_stores_city ON stores(city_id);
CREATE INDEX idx_vehicles_city ON vehicles(city_id);
CREATE INDEX idx_properties_city ON properties(city_id);
CREATE INDEX idx_rides_customer ON rides(customer_id);
CREATE INDEX idx_rides_driver ON rides(driver_id);
CREATE INDEX idx_rides_status ON rides(status);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_service_type ON orders(service_type);