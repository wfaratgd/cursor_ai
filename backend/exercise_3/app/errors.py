"""Error handlers - PRD Section 8 format."""
from flask import jsonify
from marshmallow import ValidationError
from sqlalchemy.exc import IntegrityError


def register_error_handlers(app):
    """Register error handlers with the Flask app."""

    def error_response(message, code, status_code, errors=None):
        return jsonify({
            'status': 'error',
            'message': message,
            'code': code,
            'errors': errors or {}
        }), status_code

    @app.errorhandler(400)
    def bad_request(error):
        return error_response(
            getattr(error, 'description', 'Bad request'),
            'VALIDATION_ERROR',
            400
        )

    @app.errorhandler(401)
    def unauthorized(error):
        return error_response(
            'Authentication required',
            'UNAUTHORIZED',
            401
        )

    @app.errorhandler(403)
    def forbidden(error):
        return error_response(
            getattr(error, 'description', 'Insufficient permissions'),
            'FORBIDDEN',
            403
        )

    @app.errorhandler(404)
    def not_found(error):
        return error_response(
            getattr(error, 'description', 'Resource not found'),
            'NOT_FOUND',
            404
        )

    @app.errorhandler(409)
    def conflict(error):
        return error_response(
            getattr(error, 'description', 'Duplicate or conflicting resource'),
            'CONFLICT',
            409
        )

    @app.errorhandler(429)
    def rate_limit_exceeded(error):
        return error_response(
            'Too many requests',
            'RATE_LIMIT_EXCEEDED',
            429
        )

    @app.errorhandler(500)
    def internal_error(error):
        from app import db
        db.session.rollback()
        return error_response(
            'An unexpected error occurred',
            'INTERNAL_ERROR',
            500
        )

    @app.errorhandler(ValidationError)
    def validation_error(error):
        return jsonify({
            'status': 'error',
            'message': 'Input validation failed',
            'code': 'VALIDATION_ERROR',
            'errors': error.messages
        }), 400

    @app.errorhandler(IntegrityError)
    def integrity_error(error):
        from app import db
        db.session.rollback()
        return error_response(
            'A record with this value already exists',
            'CONFLICT',
            409
        )
