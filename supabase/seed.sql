-- Dados iniciais para testes
-- Execute após o schema

-- Inserir alguns alimentos de exemplo (dados fictícios para teste)
INSERT INTO alimentos (nome, grupo, caloria, proteina, carboidrato, gordura, fibra, porcao, unidade) VALUES
('Arroz branco cozido', 'Cereais', 130, 2.5, 28, 0.4, 0.4, 100, 'g'),
('Feijão preto cozido', 'Leguminosas', 132, 8.9, 23.7, 0.5, 8.3, 100, 'g'),
('Frango grelhado', 'Carnes', 165, 31, 0, 3.6, 0, 100, 'g'),
('Ovo cozido', 'Ovos', 155, 13, 1.1, 11, 0, 100, 'g'),
('Batata doce cozida', 'Tubérculos', 90, 2, 21, 0.1, 3.3, 100, 'g'),
('Brócolis cozido', 'Hortaliças', 35, 2.4, 7.2, 0.4, 3.3, 100, 'g'),
('Banana', 'Frutas', 89, 1.1, 22.8, 0.3, 2.6, 100, 'g'),
('Maçã', 'Frutas', 52, 0.3, 14, 0.2, 2.4, 100, 'g'),
('Iogurte natural', 'Laticínios', 59, 10, 3.6, 0.7, 0, 100, 'g'),
('Leite desnatado', 'Laticínios', 35, 3.4, 5, 0.1, 0, 100, 'ml'),
('Pão integral', 'Cereais', 260, 13, 43, 4.5, 6.3, 100, 'g'),
('Aveia', 'Cereais', 389, 17, 66, 7, 10, 100, 'g'),
('Abacate', 'Frutas', 160, 2, 9, 15, 7, 100, 'g'),
('Salmão grelhado', 'Peixes', 208, 20, 0, 13, 0, 100, 'g'),
('Batata inglesa cozida', 'Tubérculos', 87, 1.9, 20, 0.1, 1.8, 100, 'g'),
('Macarrão cozido', 'Cereais', 131, 4, 25, 1.1, 1.2, 100, 'g'),
('Alface', 'Hortaliças', 15, 1.4, 2.9, 0.2, 1.3, 100, 'g'),
('Tomate', 'Hortaliças', 18, 0.9, 3.9, 0.2, 1.2, 100, 'g'),
('Cenoura', 'Hortaliças', 41, 0.9, 10, 0.2, 2.8, 100, 'g'),
('Queijo branco (ricota)', 'Laticínios', 174, 11, 3, 13, 0, 100, 'g');
