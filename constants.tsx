
import { MindMapNode, NodeStatus, NodeType } from './types';

export const INITIAL_NODES: MindMapNode[] = [
  // ROOT
  {
    id: 'python-root',
    parentId: null,
    label: 'Programación en Python',
    description: 'Ruta completa de aprendizaje desde fundamentos hasta ciencia de datos y desarrollo web.',
    type: NodeType.PARENT,
    status: NodeStatus.IN_PROGRESS,
    prerequisites: []
  },

  // 1. CONCEPTOS BASICOS
  {
    id: 'basicos',
    parentId: 'python-root',
    label: '1. Conceptos Básicos',
    description: 'Fundamentos de la algoritmia y lógica de programación.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'basicos-secuencia',
    parentId: 'basicos',
    label: '1. Secuencia',
    description: 'Orden de ejecución de las instrucciones.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'basicos-algoritmo',
    parentId: 'basicos',
    label: '2. Algoritmo',
    description: 'Definición y pasos lógicos para resolver problemas.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: ['basicos-secuencia']
  },
  {
    id: 'basicos-pseudocodigo',
    parentId: 'basicos',
    label: '3. Pseudocódigo',
    description: 'Lenguaje intermedio entre humano y máquina.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: ['basicos-algoritmo']
  },
  {
    id: 'basicos-flujo',
    parentId: 'basicos',
    label: '4. Diagrama de flujo',
    description: 'Representación visual de un algoritmo.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['basicos-pseudocodigo']
  },
  {
    id: 'flujo-def',
    parentId: 'basicos-flujo',
    label: 'Definición',
    description: 'Conceptos clave de los diagramas de flujo.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'basicos-eficacia',
    parentId: 'basicos',
    label: '5. Eficacia de algoritmo',
    description: 'Cómo medir qué tan bueno es un algoritmo.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: ['basicos-flujo']
  },
  {
    id: 'basicos-rendimiento',
    parentId: 'basicos',
    label: '6. Rendimiento de algoritmos',
    description: 'Análisis de complejidad y recursos.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['basicos-eficacia']
  },

  // 2. INSTALACION
  {
    id: 'instalacion',
    parentId: 'python-root',
    label: '2. Instalación Python',
    description: 'Preparación del entorno de desarrollo.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['basicos']
  },
  {
    id: 'instalacion-enlace',
    parentId: 'instalacion',
    label: 'enlace.txt',
    description: 'Enlaces de descarga y recursos oficiales.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: []
  },

  // 3. CONVENCIONES
  {
    id: 'convenciones',
    parentId: 'python-root',
    label: '3. Convenciones y normas',
    description: 'Buenas prácticas y estándares de codificación (PEP 8).',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['instalacion']
  },
  {
    id: 'convenciones-anotaciones',
    parentId: 'convenciones',
    label: '1. Anotaciones',
    description: 'Uso de comentarios y docstrings.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'convenciones-variables',
    parentId: 'convenciones',
    label: '3. Nomenclatura de variables',
    description: 'Snake case y reglas de nombrado.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: ['convenciones-anotaciones']
  },

  // 4. VARIABLES
  {
    id: 'variables',
    parentId: 'python-root',
    label: '4. Variables',
    description: 'Almacenamiento y tipos de datos en memoria.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['convenciones']
  },
  {
    id: 'variables-def',
    parentId: 'variables',
    label: '1. Definición',
    description: 'Qué es una variable y cómo se asigna.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'variables-tipos',
    parentId: 'variables',
    label: '4. Tipos',
    description: 'Tipos de datos primitivos y objetos.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['variables-def']
  },
  {
    id: 'tipo-numeros',
    parentId: 'variables-tipos',
    label: 'Números',
    description: 'Int, float y números complejos.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'tipo-iterables',
    parentId: 'variables-tipos',
    label: 'Objetos iterables',
    description: 'Listas, tuplas, diccionarios y conjuntos.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['tipo-numeros']
  },

  // 6. FLUJO DE CODIGO
  {
    id: 'flujo-codigo',
    parentId: 'python-root',
    label: '6. Flujo de código',
    description: 'Control de ejecución mediante saltos y ciclos.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['variables']
  },
  {
    id: 'flujo-condicionales',
    parentId: 'flujo-codigo',
    label: 'Condicionales',
    description: 'Toma de decisiones con IF, ELSE y MATCH.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'flujo-bucles',
    parentId: 'flujo-codigo',
    label: 'Bucles',
    description: 'Iteraciones con FOR y WHILE.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['flujo-condicionales']
  },

  // 8. FUNCIONES
  {
    id: 'funciones',
    parentId: 'python-root',
    label: '8. Funciones',
    description: 'Reutilización de código y modularidad.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['flujo-codigo']
  },
  {
    id: 'funciones-def',
    parentId: 'funciones',
    label: 'definición.ipynb',
    description: 'Sintaxis básica de DEF.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: []
  },

  // 9. CLASES
  {
    id: 'clases',
    parentId: 'python-root',
    label: '9. Clases',
    description: 'Programación Orientada a Objetos (POO).',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['funciones']
  },
  {
    id: 'clases-herencia',
    parentId: 'clases',
    label: '5. Herencia.ipynb',
    description: 'Extensión de funcionalidades entre clases.',
    type: NodeType.CHILD,
    status: NodeStatus.TODO,
    prerequisites: []
  },

  // 11. LIBRERIAS
  {
    id: 'librerias',
    parentId: 'python-root',
    label: '11. Librerías',
    description: 'Ecosistema extendido de Python.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: ['clases']
  },
  {
    id: 'lib-ciencia',
    parentId: 'librerias',
    label: 'Ciencia de Datos y ML',
    description: 'NumPy, Pandas, Scikit-Learn y TensorFlow.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'lib-preprocesamiento',
    parentId: 'lib-ciencia',
    label: 'Preprocesamiento y análisis',
    description: 'Manipulación de datos tabulares y matrices.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  },
  {
    id: 'pandas-root',
    parentId: 'lib-preprocesamiento',
    label: 'pandas',
    description: 'La librería estándar para análisis de datos.',
    type: NodeType.PARENT,
    status: NodeStatus.TODO,
    prerequisites: []
  }
];

export const STATUS_COLORS = {
  [NodeStatus.TODO]: '#94a3b8',
  [NodeStatus.IN_PROGRESS]: '#f59e0b',
  [NodeStatus.COMPLETED]: '#10b981'
};
