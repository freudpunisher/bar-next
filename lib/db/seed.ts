import 'dotenv/config';
import { db } from './index';
import { products, suppliers, users } from './schema';
import { hashPassword } from '../auth';

async function seed() {
    console.log('🌱 Seeding products...');

    const productData = [
        // Menu Items
        {
            name: 'Margherita Pizza',
            sku: 'PIZ-MARG',
            category: 'food' as const,
            productType: 'menu_item' as const,
            sellingPrice: '12.50',
            isActive: true,
        },
        {
            name: 'Classic Burger',
            sku: 'BRG-CLASS',
            category: 'food' as const,
            productType: 'menu_item' as const,
            sellingPrice: '15.00',
            isActive: true,
        },
        {
            name: 'Cappuccino',
            sku: 'DRK-CAPP',
            category: 'drinks' as const,
            productType: 'menu_item' as const,
            sellingPrice: '4.50',
            isActive: true,
        },
        {
            name: 'Chocolate Lava Cake',
            sku: 'DES-LAVA',
            category: 'desserts' as const,
            productType: 'menu_item' as const,
            sellingPrice: '8.00',
            isActive: true,
        },

        // Ingredients
        {
            name: 'Tomato Sauce',
            sku: 'ING-TSAUCE',
            category: 'other' as const,
            productType: 'ingredient' as const,
            sellingPrice: '0.00',
            isActive: true,
        },
        {
            name: 'Mozzarella Cheese',
            sku: 'ING-MOZZ',
            category: 'other' as const,
            productType: 'ingredient' as const,
            sellingPrice: '0.00',
            isActive: true,
        },
        {
            name: 'Burger Bun',
            sku: 'ING-BUN',
            category: 'other' as const,
            productType: 'ingredient' as const,
            sellingPrice: '0.00',
            isActive: true,
        },

        // Countables
        {
            name: 'Bottle of Water',
            sku: 'CNT-WATER',
            category: 'drinks' as const,
            productType: 'countable' as const,
            sellingPrice: '2.50',
            currentStock: '50',
            minStockLevel: '10',
            isActive: true,
        },
        {
            name: 'Canned Soda',
            sku: 'CNT-SODA',
            category: 'drinks' as const,
            productType: 'countable' as const,
            sellingPrice: '3.00',
            currentStock: '24',
            minStockLevel: '12',
            isActive: true,
        },
        {
            name: 'Artisan Bread',
            sku: 'CNT-BREAD',
            category: 'food' as const,
            productType: 'countable' as const,
            sellingPrice: '5.50',
            currentStock: '5', // Low stock
            minStockLevel: '10',
            isActive: true,
        },
        // More Menu Items
        {
            name: 'Greek Salad',
            sku: 'SAL-GREEK',
            category: 'food' as const,
            productType: 'menu_item' as const,
            sellingPrice: '10.00',
            isActive: true,
        },
        {
            name: 'Espresso',
            sku: 'DRK-ESPR',
            category: 'drinks' as const,
            productType: 'menu_item' as const,
            sellingPrice: '3.00',
            isActive: true,
        },
        {
            name: 'Iced Tea',
            sku: 'DRK-ICE',
            category: 'drinks' as const,
            productType: 'menu_item' as const,
            sellingPrice: '3.50',
            isActive: true,
        },
        {
            name: 'Tiramisu',
            sku: 'DES-TIRA',
            category: 'desserts' as const,
            productType: 'menu_item' as const,
            sellingPrice: '7.50',
            isActive: true,
        },

        // More Ingredients
        {
            name: 'Olive Oil',
            sku: 'ING-OOIL',
            category: 'other' as const,
            productType: 'ingredient' as const,
            sellingPrice: '0.00',
            isActive: true,
        },
        {
            name: 'Fresh Basil',
            sku: 'ING-BASIL',
            category: 'other' as const,
            productType: 'ingredient' as const,
            sellingPrice: '0.00',
            isActive: true,
        },
        {
            name: 'Ground Beef',
            sku: 'ING-BEEF',
            category: 'other' as const,
            productType: 'ingredient' as const,
            sellingPrice: '0.00',
            isActive: true,
        },

        // More Countables
        {
            name: 'Orange Juice Bottle',
            sku: 'CNT-OJUICE',
            category: 'drinks' as const,
            productType: 'countable' as const,
            sellingPrice: '4.00',
            currentStock: '15',
            minStockLevel: '5',
            isActive: true,
        },
        {
            name: 'Napkin Pack',
            sku: 'CNT-NAPKIN',
            category: 'other' as const,
            productType: 'countable' as const,
            sellingPrice: '0.50',
            currentStock: '100',
            minStockLevel: '20',
            isActive: true,
        },
        // Even More Items with New Categories
        {
            name: 'Fresh Lemonade',
            sku: 'DRK-LEM',
            category: 'lemonade' as const,
            productType: 'menu_item' as const,
            sellingPrice: '5.00',
            isActive: true,
        },
        {
            name: 'Jameson Whiskey',
            sku: 'WKY-JAM',
            category: 'whiskey' as const,
            productType: 'countable' as const,
            sellingPrice: '45.00',
            currentStock: '12',
            minStockLevel: '3',
            isActive: true,
            allowPortionSelling: true,
            portionName: 'Gode',
            portionPrice: '4.50',
            portionsPerUnit: 14,
        },
        {
            name: 'Baileys Irish Cream',
            sku: 'LIQ-BAI',
            category: 'liqueur' as const,
            productType: 'countable' as const,
            sellingPrice: '35.00',
            currentStock: '8',
            minStockLevel: '2',
            isActive: true,
            allowPortionSelling: true,
            portionName: 'Shot',
            portionPrice: '3.50',
            portionsPerUnit: 12,
        },
        {
            name: 'Chivas Regal 12Y',
            sku: 'WKY-CHI',
            category: 'whiskey' as const,
            productType: 'countable' as const,
            sellingPrice: '65.00',
            currentStock: '6',
            minStockLevel: '2',
            isActive: true,
            allowPortionSelling: true,
            portionName: 'Gode',
            portionPrice: '6.00',
            portionsPerUnit: 14,
        },
        {
            name: 'Hendricks Gin',
            sku: 'GIN-HEN',
            category: 'drinks' as const,
            productType: 'countable' as const,
            sellingPrice: '55.00',
            currentStock: '5',
            minStockLevel: '2',
            isActive: true,
            allowPortionSelling: true,
            portionName: 'Glass',
            portionPrice: '8.00',
            portionsPerUnit: 10,
        },
        {
            name: 'Craft IPA Beer',
            sku: 'BER-IPA',
            category: 'beer' as const,
            productType: 'countable' as const,
            sellingPrice: '7.50',
            currentStock: '48',
            minStockLevel: '12',
            isActive: true,
        },
        {
            name: 'Red Wine (Merlot)',
            sku: 'WIN-MER',
            category: 'wine' as const,
            productType: 'countable' as const,
            sellingPrice: '55.00',
            currentStock: '24',
            minStockLevel: '6',
            isActive: true,
        },
        {
            name: 'Old Fashioned',
            sku: 'CKT-OLD',
            category: 'cocktails' as const,
            productType: 'menu_item' as const,
            sellingPrice: '14.00',
            isActive: true,
        },
        {
            name: 'Caramel Macchiato',
            sku: 'COF-MAC',
            category: 'coffee' as const,
            productType: 'menu_item' as const,
            sellingPrice: '5.50',
            isActive: true,
        },
        {
            name: 'Green Jasmine Tea',
            sku: 'TEA-JAS',
            category: 'tea' as const,
            productType: 'menu_item' as const,
            sellingPrice: '4.00',
            isActive: true,
        },
    ];

    const supplierData = [
        {
            name: 'Global Beverages Ltd',
            contactPerson: 'John Drinker',
            email: 'sales@globalbevs.com',
            phone: '+257 71 000 000',
            address: 'Boulevard de l\'Uprona, Bujumbura',
            isActive: true,
        },
        {
            name: 'Premium Spirits Co',
            contactPerson: 'Sarah Walker',
            email: 'orders@premiumspirits.com',
            phone: '+257 79 000 000',
            address: 'Avenue du Large, Bujumbura',
            isActive: true,
        },
        {
            name: 'Fresh Food Wholesalers',
            contactPerson: 'Marc Gourmet',
            email: 'info@freshfoods.bi',
            phone: '+257 75 000 000',
            address: 'Marché Central, Bujumbura',
            isActive: true,
        },
        {
            name: 'Artisan Bakery Hub',
            contactPerson: 'Alice Baker',
            email: 'hello@bakeryhub.bi',
            phone: '+257 72 000 000',
            address: 'Quartier Asia, Bujumbura',
            isActive: true,
        }
    ];

    const userData = [
        {
            email: 'admin@resto.bi',
            password: 'hashed_password', // In a real app, use a real hash
            fullName: 'Administrator',
            role: 'admin' as const,
            isActive: true,
        }
    ];

    try {
        console.log('👤 Seeding users...');
        const hashedPassword = await hashPassword('password');
        for (const item of userData) {
            await db.insert(users)
                .values({ ...item, password: hashedPassword })
                .onConflictDoUpdate({
                    target: users.email,
                    set: { password: hashedPassword }
                });
            console.log(`✅ Seeded User: ${item.email}`);
        }

        console.log('📦 Seeding suppliers...');
        for (const item of supplierData) {
            await db.insert(suppliers).values(item).onConflictDoNothing();
            console.log(`✅ Seeded Supplier: ${item.name}`);
        }

        console.log('🌱 Seeding products...');

        for (const item of productData) {
            await db.insert(products).values(item).onConflictDoNothing();
            console.log(`✅ Seeded: ${item.name}`);
        }

        console.log('✨ Seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seed();
