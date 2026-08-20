"""
Comprehensive Skill Taxonomy and Concept Mapping Dictionary
Includes Programming, Frontend, Backend, Databases, Cloud/DevOps, AI/ML, Testing, and System Architecture.
"""

SKILL_TAXONOMY = {
    "Programming Languages": [
        "Python", "Java", "C++", "C#", "C", "JavaScript", "TypeScript", "Go", "Golang",
        "Rust", "Kotlin", "Swift", "Scala", "Ruby", "PHP", "R", "Dart", "MATLAB", "Perl", "Bash", "Shell"
    ],
    "Frontend Development": [
        "HTML", "HTML5", "CSS", "CSS3", "React", "React.js", "Angular", "Vue", "Vue.js",
        "Next.js", "Nuxt.js", "Svelte", "Redux", "Zustand", "Tailwind CSS", "Bootstrap",
        "Material-UI", "Sass", "SCSS", "Webpack", "Vite", "Responsive Design", "Web Vitals"
    ],
    "Backend & Microservices": [
        "Spring Boot", "Spring Cloud", "Hibernate", "Node.js", "Express.js", "NestJS",
        "Django", "FastAPI", "Flask", "Ruby on Rails", "ASP.NET", ".NET Core",
        "REST API", "GraphQL", "gRPC", "Microservices", "Celery", "Kafka", "RabbitMQ", "Event-Driven Architecture"
    ],
    "Databases & Caching": [
        "MySQL", "PostgreSQL", "MongoDB", "Oracle", "Microsoft SQL Server", "SQLite",
        "Redis", "Cassandra", "DynamoDB", "Elasticsearch", "Neo4j", "CouchDB", "Snowflake", "BigQuery", "SQL"
    ],
    "Cloud & DevOps": [
        "AWS", "Amazon Web Services", "Azure", "Google Cloud", "GCP", "Docker", "Kubernetes",
        "Terraform", "Ansible", "Jenkins", "GitHub Actions", "GitLab CI", "CI/CD",
        "Linux", "Nginx", "Apache", "Serverless", "Prometheus", "Grafana"
    ],
    "AI, ML & Data Science": [
        "Machine Learning", "Deep Learning", "NLP", "Natural Language Processing", "Computer Vision",
        "TensorFlow", "PyTorch", "Keras", "Scikit-learn", "Pandas", "NumPy", "OpenCV",
        "Hugging Face", "Transformers", "LLM", "Generative AI", "LangChain", "LlamaIndex",
        "RAG", "Data Mining", "Statistical Analysis", "XGBoost", "LightGBM"
    ],
    "Data Engineering & BI": [
        "ETL", "Apache Spark", "Hadoop", "Airflow", "Tableau", "Power BI", "Data Modeling", "Data Warehousing"
    ],
    "Architectural & Conceptual Competencies": [
        "Relational Database", "NoSQL Database", "Cloud Computing", "Microservices",
        "Containerization", "Container Orchestration", "CI/CD", "Machine Learning",
        "Deep Learning", "Data Visualization", "Caching", "Message Broker", "Distributed Systems"
    ],
    "Software Engineering & Tools": [
        "Git", "GitHub", "GitLab", "Bitbucket", "JIRA", "Confluence", "Postman", "Swagger",
        "Maven", "Gradle", "JUnit", "Mockito", "Pytest", "Jest", "Cypress", "Selenium", "TDD", "Agile", "Scrum"
    ],
    "Certifications": [
        "AWS Certified Solutions Architect", "AWS Certified Cloud Practitioner", "AWS Certified Developer",
        "Azure Fundamentals", "Azure Administrator", "Google Associate Cloud Engineer",
        "Oracle Certified Associate", "Spring Professional Certification", "CKA", "CKAD",
        "PMP", "Certified Scrum Master", "CompTIA Security+"
    ]
}

# Semantic Concept Clusters: Matches high-level concepts in JD with concrete implementations in Resume
CONCEPT_CLUSTERS = {
    "relational database": ["mysql", "postgresql", "oracle", "sql server", "sqlite", "mariadb", "sql"],
    "nosql database": ["mongodb", "cassandra", "dynamodb", "redis", "couchdb", "neo4j"],
    "cloud computing": ["aws", "azure", "google cloud", "gcp", "amazon web services"],
    "frontend development": ["react", "react.js", "angular", "vue", "vue.js", "html", "css", "javascript", "typescript"],
    "backend development": ["spring boot", "django", "fastapi", "flask", "node.js", "express", "asp.net", "java", "python"],
    "containerization": ["docker", "podman", "containerd"],
    "container orchestration": ["kubernetes", "k8s", "openshift", "docker swarm"],
    "ci/cd": ["jenkins", "github actions", "gitlab ci", "travis ci", "circleci", "azure devops"],
    "machine learning": ["scikit-learn", "tensorflow", "pytorch", "keras", "xgboost", "random forest", "svm"],
    "deep learning": ["tensorflow", "pytorch", "keras", "cnn", "rnn", "transformer", "neural networks"],
    "data visualization": ["tableau", "power bi", "matplotlib", "seaborn", "plotly", "d3.js"],
    "caching": ["redis", "memcached", "hazelcast"],
    "message broker": ["kafka", "rabbitmq", "activemq", "sqs"]
}

# Common Synonyms
SKILL_SYNONYMS = {
    "js": "JavaScript",
    "ts": "TypeScript",
    "py": "Python",
    "golang": "Go",
    "reactjs": "React",
    "react.js": "React",
    "angularjs": "Angular",
    "vuejs": "Vue",
    "vue.js": "Vue",
    "nodejs": "Node.js",
    "node": "Node.js",
    "expressjs": "Express.js",
    "express": "Express.js",
    "springboot": "Spring Boot",
    "k8s": "Kubernetes",
    "postgres": "PostgreSQL",
    "mssql": "Microsoft SQL Server",
    "gcp": "Google Cloud",
    "aws": "AWS",
    "amazon web services": "AWS",
    "rest": "REST API",
    "restful": "REST API",
    "restful api": "REST API",
    "rest apis": "REST API",
    "scikit learn": "Scikit-learn",
    "sklearn": "Scikit-learn",
    "tf": "TensorFlow",
    "git": "Git",
    "docker": "Docker"
}
