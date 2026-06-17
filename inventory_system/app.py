from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_mysqldb import MySQL
import os
import pandas as pd
from werkzeug.utils import secure_filename

app = Flask(__name__)

# MySQL Configuration
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = ''
app.config['MYSQL_DB'] = 'inventory_db'
app.config['MYSQL_CURSORCLASS'] = 'DictCursor'
app.config['MYSQL_USE_AUTOCOMMIT'] = True

mysql = MySQL(app)

# Upload folder configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'uploads')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/products-page')
def products_page():
    return render_template('products.html')

@app.route('/billing')
def billing_page():
    return render_template('billing.html')

@app.route('/products', methods=['GET', 'POST'])
def handle_products():
    cur = mysql.connection.cursor()
    if request.method == 'GET':
        try:
            cur.execute("SELECT * FROM products")
            products = cur.fetchall()
            print(f"DEBUG: Fetched {len(products)} products from DB")
            return jsonify(products)
        except Exception as e:
            print(f"DEBUG: GET ERROR: {str(e)}")
            return jsonify({"error": str(e)}), 500
        finally:
            cur.close()

    if request.method == 'POST':
        file = request.files.get('image')
        filename = ''
        if file and file.filename != '' and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))

        data = request.form
        print(f"DEBUG: Received POST data: {data}")
        try:
            cur.execute("""
                INSERT INTO products (product_id, product_name, price, image_path) 
                VALUES (%s, %s, %s, %s)
            """, (data['product_id'], data['product_name'], data['price'], filename))
            mysql.connection.commit()
            print("DEBUG: INSERT successful and committed")
            return jsonify({"message": "Product added successfully"}), 201
        except Exception as e:
            print(f"DEBUG: POST ERROR: {str(e)}")
            return jsonify({"error": str(e)}), 500
        finally:
            cur.close()

@app.route('/products/<string:product_id>', methods=['PUT', 'DELETE'])
def update_delete_product(product_id):
    cur = mysql.connection.cursor()
    if request.method == 'PUT':
        file = request.files.get('image')
        data = request.form
        print(f"DEBUG: Received PUT data for {product_id}: {data}")
        try:
            if file and file.filename != '' and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                cur.execute("UPDATE products SET product_name=%s, price=%s, image_path=%s WHERE product_id=%s", 
                            (data['product_name'], data['price'], filename, product_id))
            else:
                cur.execute("UPDATE products SET product_name=%s, price=%s WHERE product_id=%s", 
                            (data['product_name'], data['price'], product_id))
            mysql.connection.commit()
            print("DEBUG: UPDATE successful and committed")
            return jsonify({"message": "Product updated successfully"})
        except Exception as e:
            print(f"DEBUG: PUT ERROR: {str(e)}")
            return jsonify({"error": str(e)}), 500
        finally:
            cur.close()
    
    if request.method == 'DELETE':
        try:
            print(f"DEBUG: Deleting product {product_id}")
            cur.execute("DELETE FROM products WHERE product_id=%s", (product_id,))
            mysql.connection.commit()
            print("DEBUG: DELETE successful and committed")
            return jsonify({"message": "Product deleted successfully"})
        except Exception as e:
            print(f"DEBUG: DELETE ERROR: {str(e)}")
            return jsonify({"error": str(e)}), 500
        finally:
            cur.close()

@app.route('/import', methods=['POST'])
def import_products():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400

    try:
        if file.filename.endswith('.xlsx'):
            df = pd.read_excel(file)
        elif file.filename.endswith('.csv'):
            df = pd.read_csv(file)
        else:
            return jsonify({"error": "Unsupported file format"}), 400

        cur = mysql.connection.cursor()
        success_count = 0
        for _, row in df.iterrows():
            try:
                # Ensure we handle missing columns or data
                product_id = str(row.get('product_id', ''))
                product_name = str(row.get('product_name', ''))
                price = float(row.get('price', 0))
                
                if product_id and product_name:
                    cur.execute("""
                        INSERT INTO products (product_id, product_name, price) 
                        VALUES (%s, %s, %s)
                        ON DUPLICATE KEY UPDATE product_name=%s, price=%s
                    """, (product_id, product_name, price, product_name, price))
                    success_count += 1
            except Exception as row_error:
                print(f"DEBUG: Row import error: {row_error}")
        
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": f"Successfully imported {success_count} products"}), 200
    except Exception as e:
        print(f"DEBUG: IMPORT ERROR: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    import os
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port)