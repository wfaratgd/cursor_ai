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
limiter = None  # Set in create_app if Flask-Limiter available

SWAGGER_TEMPLATE = {
    'swagger': '2.0',
    'info': {
        'title': 'Customer Support Ticket System API',
        'description': 'REST API for customer support ticket management',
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

    _register_jwt_handlers(app)

    from app.routes.auth import auth_bp
    from app.routes.tickets import tickets_bp
    from app.routes.users import users_bp
    from app.routes.agents import agents_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(tickets_bp, url_prefix='/api')
    app.register_blueprint(users_bp, url_prefix='/api')
    app.register_blueprint(agents_bp, url_prefix='/api')

    from app.errors import register_error_handlers
    register_error_handlers(app)

    _setup_rate_limiter(app)

    with app.app_context():
        db.create_all()
        _seed_initial_data()

    return app


def _seed_initial_data():
    """Seed initial data if needed."""
    from app.models.user import User
    if User.query.count() == 0:
        admin = User(
            name='Admin',
            email='admin@support.com',
            role='admin'
        )
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit()


def _register_jwt_handlers(app):
    """JWT error callbacks - return PRD format for 401."""
    from flask import jsonify

    @jwt.unauthorized_loader
    def unauthorized_callback(reason):
        return jsonify({
            'status': 'error',
            'message': 'Authentication required',
            'code': 'UNAUTHORIZED',
            'errors': {}
        }), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(reason):
        return jsonify({
            'status': 'error',
            'message': 'Invalid or expired token',
            'code': 'UNAUTHORIZED',
            'errors': {}
        }), 401


def _setup_rate_limiter(app):
    """Setup rate limiting - 100 requests per minute per user (NFR-007)."""
    global limiter
    try:
        from flask_limiter import Limiter
        from flask_limiter.util import get_remote_address

        def get_user_identifier():
            try:
                from flask_jwt_extended import get_jwt_identity
                identity = get_jwt_identity()
                if identity:
                    return f"user:{identity}"
            except (RuntimeError, ImportError):
                pass
            return f"ip:{get_remote_address()}"

        limiter = Limiter(
            app=app,
            key_func=get_user_identifier,
            default_limits=["100 per minute"],
            storage_uri="memory://"
        )
    except ImportError:
        limiter = None
