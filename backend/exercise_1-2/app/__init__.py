"""Flask application factory."""
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_marshmallow import Marshmallow
from flasgger import Swagger

from config import config

db = SQLAlchemy()
ma = Marshmallow()
jwt = JWTManager()

SWAGGER_TEMPLATE = {
    'swagger': '2.0',
    'info': {
        'title': 'Blogging Platform API',
        'description': 'REST API for a blogging platform with authentication, posts, comments, and categories',
        'version': '1.0.0'
    },
    'securityDefinitions': {
        'BearerAuth': {
            'type': 'apiKey',
            'name': 'Authorization',
            'in': 'header',
            'description': 'JWT token: Bearer <token>'
        }
    }
}


def create_app(config_name='default'):
    """Create and configure the Flask application."""
    app = Flask(__name__)
    app.config.from_object(config[config_name])

    db.init_app(app)
    ma.init_app(app)
    jwt.init_app(app)
    Swagger(app, template=SWAGGER_TEMPLATE)

    from app.routes.auth import auth_bp
    from app.routes.posts import posts_bp
    from app.routes.comments import comments_bp
    from app.routes.categories import categories_bp
    from app.routes.search import search_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(posts_bp, url_prefix='/api')
    app.register_blueprint(comments_bp, url_prefix='/api')
    app.register_blueprint(categories_bp, url_prefix='/api')
    app.register_blueprint(search_bp, url_prefix='/api')

    from app.errors import register_error_handlers
    register_error_handlers(app)

    with app.app_context():
        db.create_all()
        _seed_categories()

    return app


def _seed_categories():
    """Seed default categories if none exist."""
    from app.models.category import Category
    if Category.query.count() == 0:
        for name in ['Technology', 'Lifestyle', 'Travel', 'Food', 'Sports']:
            db.session.add(Category(name=name))
        db.session.commit()
