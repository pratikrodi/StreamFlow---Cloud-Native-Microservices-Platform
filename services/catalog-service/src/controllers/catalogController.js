const logger = require('../logger');

const catalogProducts = new Map([
  [
    'prod_1',
    {
      id: 'prod_1',
      name: 'StreamFlow Enterprise Cloud Suite',
      category: 'Cloud Platform',
      price: 299.99,
      description: 'High performance cloud-native microservice management platform',
      stock: 50,
      createdAt: new Date().toISOString()
    }
  ],
  [
    'prod_2',
    {
      id: 'prod_2',
      name: 'Kubernetes Observability Pack',
      category: 'DevOps Tools',
      price: 149.50,
      description: 'Full Prometheus, Grafana & CloudWatch monitoring integration kit',
      stock: 120,
      createdAt: new Date().toISOString()
    }
  ],
  [
    'prod_3',
    {
      id: 'prod_3',
      name: 'ArgoCD GitOps Deployment Module',
      category: 'DevOps Tools',
      price: 99.00,
      description: 'Continuous reconciliation and Blue-Green rollout controller for EKS',
      stock: 85,
      createdAt: new Date().toISOString()
    }
  ]
]);

let idCounter = 4;

const getAllProducts = (req, res) => {
  const products = Array.from(catalogProducts.values());
  res.status(200).json({ count: products.length, products });
};

const getProductById = (req, res) => {
  const { id } = req.params;
  const product = catalogProducts.get(id);

  if (!product) {
    logger.warn('Product not found', { id });
    return res.status(404).json({ error: 'Product not found' });
  }

  res.status(200).json({ product });
};

const searchProducts = (req, res) => {
  const { q, category } = req.query;
  let results = Array.from(catalogProducts.values());

  if (q) {
    const query = q.toLowerCase();
    results = results.filter(
      p => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
    );
  }

  if (category) {
    results = results.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  res.status(200).json({ count: results.length, query: q, results });
};

const createProduct = (req, res) => {
  const { name, category, price, description, stock } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({ error: 'Name, category, and price are required' });
  }

  const newId = `prod_${idCounter++}`;
  const newProduct = {
    id: newId,
    name,
    category,
    price: parseFloat(price),
    description: description || '',
    stock: stock ? parseInt(stock, 10) : 100,
    createdAt: new Date().toISOString()
  };

  catalogProducts.set(newId, newProduct);
  logger.info('Product created successfully', { productId: newId, name });

  res.status(201).json({ message: 'Product created', product: newProduct });
};

const updateProduct = (req, res) => {
  const { id } = req.params;
  const existing = catalogProducts.get(id);

  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const updated = {
    ...existing,
    ...req.body,
    id, // preserve ID
    updatedAt: new Date().toISOString()
  };

  catalogProducts.set(id, updated);
  logger.info('Product updated', { productId: id });

  res.status(200).json({ message: 'Product updated', product: updated });
};

const deleteProduct = (req, res) => {
  const { id } = req.params;

  if (!catalogProducts.has(id)) {
    return res.status(404).json({ error: 'Product not found' });
  }

  catalogProducts.delete(id);
  logger.info('Product deleted', { productId: id });

  res.status(200).json({ message: `Product ${id} deleted successfully` });
};

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  catalogProducts
};
