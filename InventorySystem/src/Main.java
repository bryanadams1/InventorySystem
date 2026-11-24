
import java.util.Scanner;
import java.util.ArrayList;
import java.io.FileWriter;
import java.io.IOException;
import java.io.File;
import java.io.BufferedReader;
import java.io.FileReader;

// MAIN CLASS
public class Main {

    // OUR SHOP INVENTORY
    static ArrayList<Product> products = new ArrayList<>();

    public static void main(String[] args) {

        Scanner scan = new Scanner(System.in);

        // LOAD SAVED PRODUCTS
        loadProducts();

        int choice;

        do {

            System.out.println("\n================================");
            System.out.println("   INVENTORY MANAGEMENT SYSTEM");
            System.out.println("================================");

            System.out.println("1. Add Product");
            System.out.println("2. View Products");
            System.out.println("3. Update Product");
            System.out.println("4. Delete Product");
            System.out.println("5. Search Product");
            System.out.println("6. Stock In");
            System.out.println("7. Stock Out");
            System.out.println("8. View Reports");
            System.out.println("9. Calculate Stock Value");
            System.out.println("0. Exit");

            System.out.print("\nEnter your choice: ");
            choice = scan.nextInt();

            scan.nextLine();

            switch (choice) {

                case 1:
                    addProduct(scan);
                    break;

                case 2:
                    displayProducts();
                    break;

                case 3:
                    updateProduct(scan);
                    break;

                case 4:
                    deleteProduct(scan);
                    break;

                case 5:
                    searchProduct(scan);
                    break;

                case 6:
                    stockIn(scan);
                    break;

                case 7:
                    stockOut(scan);
                    break;

                case 8:
                    viewReports();
                    break;

                case 9:
                    double stockValue = calculateStockValue();

                    System.out.printf(
                            "\nTotal Stock Value: GHS %,.2f%n",
                            stockValue
                    );
                    break;

                case 0:
                    saveProducts();
                    System.out.println("Exiting program...");
                    break;

                default:
                    System.out.println("Invalid choice!");
            }

        } while (choice != 0);

        scan.close();
    }


    // ADD INITIAL PRODUCTS
    public static void addInitialProducts() {

        products.add(new Product("HP Laptop", 5500.00, 8));
        products.add(new Product("Dell Laptop", 6200.00, 5));
        products.add(new Product("Wireless Mouse", 120.00, 30));
        products.add(new Product("USB Keyboard", 180.00, 20));
        products.add(new Product("24-inch Monitor", 1450.00, 10));
        products.add(new Product("USB Flash Drive 64GB", 95.00, 40));
        products.add(new Product("Laptop Charger", 250.00, 15));
        products.add(new Product("HDMI Cable", 80.00, 25));
    }


    // LOAD PRODUCTS FROM FILE
    public static void loadProducts() {

        File file = new File("inventory.txt");

        if (!file.exists() || file.length() == 0) {

            System.out.println("No saved inventory found.");
            System.out.println("Loading default products...");

            addInitialProducts();

            return;
        }

        try {

            BufferedReader reader = new BufferedReader(new FileReader(file));

            String line;

            while ((line = reader.readLine()) != null) {

                String[] parts = line.split(",");

                if (parts.length == 3) {

                    String name = parts[0];
                    double price = Double.parseDouble(parts[1]);
                    int quantity = Integer.parseInt(parts[2]);

                    Product product = new Product(name, price, quantity);

                    products.add(product);
                }
            }

            reader.close();

            System.out.println("Inventory loaded successfully!");

        } catch (IOException e) {

            System.out.println("Error loading inventory: " + e.getMessage());

        } catch (NumberFormatException e) {

            System.out.println("Invalid product data in inventory file.");
        }
    }


    // ADD PRODUCT METHOD
    public static void addProduct(Scanner scan) {

        System.out.println("\n========== ADD NEW PRODUCT ==========");

        System.out.print("Enter product name: ");
        String name = scan.nextLine();

        System.out.print("Enter product price: ");
        double price = scan.nextDouble();

        System.out.print("Enter product quantity: ");
        int quantity = scan.nextInt();

        Product newProduct = new Product(name, price, quantity);

        products.add(newProduct);

        System.out.println("\nProduct added successfully!");
    }


    // DISPLAY ALL PRODUCTS
    public static void displayProducts() {

        System.out.println("\n========== AVAILABLE PRODUCTS ==========");

        for (Product product : products) {

            System.out.println("Product: " + product.name);

            System.out.printf(
                    "Price: GHS %,.2f%n",
                    product.price
            );

            System.out.println("Quantity: " + product.quantity);

            System.out.println("--------------------------------");
        }
    }


    // UPDATE PRODUCT METHOD
    public static void updateProduct(Scanner scan) {

        System.out.print("\nEnter product name to update: ");
        String name = scan.nextLine();

        boolean found = false;

        for (Product product : products) {

            if (product.name.equalsIgnoreCase(name)) {

                found = true;

                System.out.println("\nProduct found!");
                System.out.println("Name: " + product.name);

                System.out.printf(
                        "Current Price: GHS %,.2f%n",
                        product.price
                );

                System.out.println("Current Quantity: " + product.quantity);

                System.out.println("\nWhat would you like to update?");
                System.out.println("1. Update Price");
                System.out.println("2. Update Quantity");
                System.out.println("3. Update Both");

                System.out.print("\nEnter your choice: ");
                int updateChoice = scan.nextInt();

                switch (updateChoice) {

                    case 1:
                        System.out.print("Enter new price: ");
                        product.price = scan.nextDouble();
                        System.out.println("\nPrice updated successfully!");
                        break;

                    case 2:
                        System.out.print("Enter new quantity: ");
                        product.quantity = scan.nextInt();
                        System.out.println("\nQuantity updated successfully!");
                        break;

                    case 3:
                        System.out.print("Enter new price: ");
                        product.price = scan.nextDouble();

                        System.out.print("Enter new quantity: ");
                        product.quantity = scan.nextInt();

                        System.out.println("\nProduct updated successfully!");
                        break;

                    default:
                        System.out.println("Invalid update choice!");
                }

                break;
            }
        }

        if (!found) {
            System.out.println("\nProduct not found!");
        }
    }


    // DELETE PRODUCT METHOD
    public static void deleteProduct(Scanner scan) {

        System.out.print("\nEnter product name to delete: ");
        String name = scan.nextLine();

        boolean found = false;

        for (int i = 0; i < products.size(); i++) {

            if (products.get(i).name.equalsIgnoreCase(name)) {

                products.remove(i);

                found = true;

                System.out.println("\nProduct deleted successfully!");

                break;
            }
        }

        if (!found) {
            System.out.println("\nProduct not found!");
        }
    }


    // SEARCH PRODUCT METHOD
    public static void searchProduct(Scanner scan) {

        System.out.print("\nEnter product name to search: ");
        String name = scan.nextLine();

        boolean found = false;

        for (Product product : products) {

            if (product.name.toLowerCase().contains(name.toLowerCase())) {

                found = true;

                System.out.println("\nProduct found!");
                System.out.println("Name: " + product.name);

                System.out.printf(
                        "Price: GHS %,.2f%n",
                        product.price
                );

                System.out.println("Quantity: " + product.quantity);

                System.out.println("--------------------------------");
            }
        }

        if (!found) {
            System.out.println("\nProduct not found!");
        }
    }


    // STOCK IN METHOD
    public static void stockIn(Scanner scan) {

        System.out.print("\nEnter product name: ");
        String name = scan.nextLine();

        boolean found = false;

        for (Product product : products) {

            if (product.name.equalsIgnoreCase(name)) {

                found = true;

                System.out.println("\nProduct found!");
                System.out.println("Product: " + product.name);
                System.out.println("Current Quantity: " + product.quantity);

                System.out.print("\nEnter quantity received: ");
                int received = scan.nextInt();

                if (received <= 0) {

                    System.out.println("\nEnter a quantity greater than zero!");

                } else {

                    product.quantity += received;

                    System.out.println("\nStock added successfully!");
                    System.out.println("New Quantity: " + product.quantity);
                }

                break;
            }
        }

        if (!found) {
            System.out.println("\nProduct not found!");
        }
    }


    // STOCK OUT METHOD
    public static void stockOut(Scanner scan) {

        System.out.print("\nEnter product name: ");
        String name = scan.nextLine();

        boolean found = false;

        for (Product product : products) {

            if (product.name.equalsIgnoreCase(name)) {

                found = true;

                System.out.println("\nProduct found!");
                System.out.println("Product: " + product.name);
                System.out.println("Current Quantity: " + product.quantity);

                System.out.print("\nEnter quantity sold: ");
                int sold = scan.nextInt();

                if (sold <= 0) {

                    System.out.println("\nEnter a quantity greater than zero!");

                } else if (sold > product.quantity) {

                    System.out.println("\nNot enough stock available!");

                } else {

                    product.quantity -= sold;

                    System.out.println("\nStock removed successfully!");
                    System.out.println("Remaining Quantity: " + product.quantity);
                }

                break;
            }
        }

        if (!found) {
            System.out.println("\nProduct not found!");
        }
    }


    // VIEW INVENTORY REPORTS
    public static void viewReports() {

        int totalProducts = products.size();
        int totalQuantity = 0;
        int lowStock = 0;

        System.out.println("\n========== INVENTORY REPORT ==========");

        for (Product product : products) {

            totalQuantity += product.quantity;

            if (product.quantity <= 5) {
                lowStock++;
            }
        }

        System.out.println("Total Different Products: " + totalProducts);
        System.out.println("Total Units in Stock: " + totalQuantity);
        System.out.println("Low Stock Products: " + lowStock);

        System.out.println("\n========== LOW STOCK LIST ==========");

        boolean found = false;

        for (Product product : products) {

            if (product.quantity <= 5) {

                found = true;

                System.out.println("Product: " + product.name);
                System.out.println("Quantity: " + product.quantity);

                System.out.println("--------------------------------");
            }
        }

        if (!found) {
            System.out.println("No low-stock products!");
        }
    }


    // CALCULATE TOTAL STOCK VALUE
    public static double calculateStockValue() {

        double total = 0;

        for (Product product : products) {

            total += product.price * product.quantity;
        }

        return total;
    }


    // SAVE PRODUCTS TO FILE
    public static void saveProducts() {

        try {

            File file = new File("inventory.txt");

            System.out.println("\nSaving to: " + file.getAbsolutePath());

            FileWriter writer = new FileWriter(file);

            for (Product product : products) {

                writer.write(
                        product.name + "," +
                                product.price + "," +
                                product.quantity + "\n"
                );
            }

            writer.close();

            System.out.println("Products saved successfully!");

        } catch (IOException e) {

            System.out.println("Error saving products: " + e.getMessage());
        }
    }

}
