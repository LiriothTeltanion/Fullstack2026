// The schemas for posts and store are read directly from db/schema.sql.
export function queries(key, schema) {
  const sets = {
    posts: {
      "Read and create posts":
        "SELECT * FROM posts ORDER BY id;\nINSERT INTO posts(title,content) VALUES ('Studio log','A first take') RETURNING *;",
      "Book catalogue":
        "SELECT * FROM books ORDER BY title;\nINSERT INTO books(title,author,published_year) VALUES ('The Time Machine','H. G. Wells',1895) RETURNING *;",
      "Update and delete":
        "UPDATE posts SET title='Changed' WHERE id=1 RETURNING *;\nDELETE FROM posts WHERE id=2 RETURNING *;\nSELECT * FROM posts;",
    },
    knex: {
      "Price & categories":
        "SELECT name,price FROM products WHERE price < 60 ORDER BY price;\nSELECT name, category FROM products WHERE category IN ('tech','home') ORDER BY name;",
      "Order details":
        "SELECT o.id,c.name AS customer,p.name AS product,o.quantity FROM orders o JOIN customers c ON c.id=o.customer_id JOIN products p ON p.id=o.product_id ORDER BY o.id;",
      "Spending per customer":
        "SELECT c.id,c.name,coalesce(sum(p.price*o.quantity),0) AS total FROM customers c LEFT JOIN orders o ON o.customer_id=c.id LEFT JOIN products p ON p.id=o.product_id GROUP BY c.id,c.name ORDER BY total DESC,c.id;",
      "Find products": "SELECT name FROM products WHERE name ILIKE '%tea%';",
      "Order and update stock":
        "BEGIN;\nWITH sale AS (UPDATE products SET stock=stock-1 WHERE id=1 AND stock>0 RETURNING id) INSERT INTO orders(customer_id,product_id,quantity) SELECT 1,id,1 FROM sale RETURNING *;\nSELECT name,stock FROM products WHERE id=1;\nCOMMIT;",
    },
    authors: {
      "Author index":
        "SELECT * FROM authors ORDER BY name;\nSELECT a.name,b.title,b.year FROM books b JOIN authors a ON b.author_id=a.id WHERE a.id=2 ORDER BY b.year;",
      "Add a book":
        "INSERT INTO books(title,year,author_id) VALUES ('The Left Hand of Darkness',1969,2) RETURNING *;\nSELECT * FROM books WHERE author_id=2;",
    },
  };
  const seed =
    key === "authors"
      ? `CREATE TABLE authors(id serial PRIMARY KEY,name text NOT NULL,country text);
 CREATE TABLE books(id serial PRIMARY KEY,title text NOT NULL,year integer,author_id int NOT NULL REFERENCES authors);
 INSERT INTO authors(name,country) VALUES ('J.R.R. Tolkien','United Kingdom'),('Ursula K. Le Guin','United States'),('Frank Herbert','United States');
 INSERT INTO books(title,year,author_id) VALUES ('The Hobbit',1937,1),('The Lord of the Rings',1954,1),('A Wizard of Earthsea',1968,2),('The Dispossessed',1974,2),('Dune',1965,3);`
      : schema;
  return Object.entries(sets[key]).map(([file, sql]) => ({ seed, file, sql }));
}
