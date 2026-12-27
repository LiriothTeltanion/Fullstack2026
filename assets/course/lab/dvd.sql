-- A compact, deterministic DVD rental fixture. New data, same teaching schema.
CREATE TABLE country (country_id int PRIMARY KEY, country text);
CREATE TABLE city (city_id int PRIMARY KEY, city text, country_id int REFERENCES country);
CREATE TABLE address (address_id int PRIMARY KEY, address text, address2 text, district text, city_id int REFERENCES city, postal_code text, phone text);
CREATE TABLE store (store_id int PRIMARY KEY, address_id int REFERENCES address);
CREATE TABLE staff (staff_id int PRIMARY KEY, store_id int REFERENCES store, first_name text, last_name text);
CREATE TABLE customer (customer_id int PRIMARY KEY, store_id int REFERENCES store, first_name text, last_name text, email text, address_id int REFERENCES address, create_date date, active int);
CREATE TABLE language (language_id serial PRIMARY KEY, name text, last_update timestamp DEFAULT current_timestamp);
CREATE TABLE film (film_id int PRIMARY KEY, title text, description text, release_year int, language_id int REFERENCES language, rental_duration int, rental_rate numeric(6,2), length int, replacement_cost numeric(6,2), rating text, special_features text[], last_update timestamp DEFAULT current_timestamp);
CREATE TABLE inventory (inventory_id int PRIMARY KEY, film_id int REFERENCES film, store_id int REFERENCES store);
CREATE TABLE rental (rental_id int PRIMARY KEY, rental_date timestamp, inventory_id int REFERENCES inventory, customer_id int REFERENCES customer, return_date timestamp, staff_id int REFERENCES staff);
CREATE TABLE payment (payment_id int PRIMARY KEY, customer_id int REFERENCES customer, staff_id int REFERENCES staff, rental_id int REFERENCES rental, amount numeric(6,2), payment_date timestamp);
CREATE TABLE actor (actor_id int PRIMARY KEY, first_name text, last_name text);
CREATE TABLE film_actor (actor_id int REFERENCES actor, film_id int REFERENCES film);
CREATE TABLE category (category_id int PRIMARY KEY, name text);
CREATE TABLE film_category (category_id int REFERENCES category, film_id int REFERENCES film);
INSERT INTO country VALUES (1,'Israel'),(2,'United States');
INSERT INTO city VALUES (1,'Beersheba',1),(2,'Austin',2);
INSERT INTO address VALUES (1,'Studio Lane',NULL,'South',1,'00000','555-0100'),(2,'River Road',NULL,'Texas',2,'00001','555-0101');
INSERT INTO store VALUES (1,1),(2,2);
INSERT INTO staff VALUES (1,1,'Alma','Light'),(2,2,'Sam','Rivera');
INSERT INTO customer VALUES
(1,1,'Anne','Allen','anne@example.org',1,'2026-01-05',1),
(2,2,'Marina','Lopez','marina@example.org',2,'2026-03-14',1),
(3,2,'Bob','Brooks','bob@example.org',2,'2026-03-14',1),
(4,1,'Yuval','Levi','yuval@example.org',1,'2026-12-12',1);
INSERT INTO language(name) VALUES ('English'),('German'),('French'),('Hebrew');
INSERT INTO film(film_id,title,description,release_year,language_id,rental_duration,rental_rate,length,replacement_cost,rating,special_features)
SELECT i, CASE i WHEN 1 THEN 'ACADEMY DINOSAUR' WHEN 2 THEN 'ABOVE THE CLOUDS' WHEN 3 THEN 'RIVER BOAT RIDDLE' WHEN 4 THEN 'SUMO SPIRIT' ELSE 'NIGHT TRAIN '||i END,
CASE WHEN i%2=0 THEN 'A brave boxer meets a ghost in a boat' ELSE 'A story of a sumo wrestler on an adventure in the desert' END,
2004+i%5,1+i%3,3+i%3,0.99+i%5,68+(i*11)%100,10+i%17,CASE WHEN i%2=0 THEN 'PG' ELSE 'G' END,ARRAY['Trailers']
FROM generate_series(1,24) i;
INSERT INTO film SELECT 150,'BLUE HOUR','The last train',2006,1,2,0.99,114,15.99,'G',ARRAY['Deleted Scenes'],current_timestamp;
INSERT INTO inventory SELECT i, 1+i%21,1+i%2 FROM generate_series(1,42) i;
INSERT INTO rental SELECT i, timestamp '2026-11-01'+ i*interval '1 day',i,1+i%4,
CASE WHEN i%4=0 THEN NULL ELSE timestamp '2026-11-01'+(i+i%10)*interval '1 day' END,1+i%2 FROM generate_series(1,40) i;
INSERT INTO payment SELECT rental_id, customer_id, staff_id, rental_id, 1.25+rental_id%9, rental_date FROM rental;
INSERT INTO actor VALUES (1,'Penelope','Guiness'),(2,'Joe','Swank'),(3,'Ann','April'),(4,'John','Jones');
INSERT INTO film_actor SELECT 1+i%3,i FROM generate_series(1,24) i;
INSERT INTO film_actor SELECT 4,i FROM generate_series(1,24) i;
INSERT INTO category VALUES (1,'Action'),(2,'Horror'),(3,'Family'),(4,'Children'),(5,'Comedy');
INSERT INTO film_category SELECT 1+i%5,i FROM generate_series(1,24) i;
