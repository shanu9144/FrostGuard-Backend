import os
import logging
from pathlib import Path
from dataclasses import dataclass
from dotenv import load_dotenv

log = logging.getLogger(__name__)
ENV_FILE = Path(__file__).resolve().parents[1] / '.env'
env_loaded = load_dotenv(ENV_FILE, override=False)
log.info('Environment file loaded: %s', 'yes' if env_loaded else 'not found or already present in process environment')

@dataclass(frozen=True)
class Settings:
    bootstrap_servers: str = os.getenv('KAFKA_BOOTSTRAP_SERVERS', '')
    username: str = os.getenv('KAFKA_SASL_USERNAME', '')
    password: str = os.getenv('KAFKA_SASL_PASSWORD', '')
    security_protocol: str = os.getenv('KAFKA_SECURITY_PROTOCOL', 'SASL_PLAINTEXT')
    mechanism: str = os.getenv('KAFKA_SASL_MECHANISM', 'SCRAM-SHA-512')
    group_id: str = os.getenv('KAFKA_CONSUMER_GROUP_ID', 'x0-team_frostguard-dashboard')
    status_topic: str = os.getenv('KAFKA_STATUS_TOPIC', 'x0-team_frostguard.status')
    incident_topic: str = os.getenv('KAFKA_INCIDENT_TOPIC', 'x0-team_frostguard.incidents')
    dlq_topic: str = os.getenv('KAFKA_DLQ_TOPIC', 'x0-team_frostguard.dlq')
    auto_offset_reset: str = os.getenv('KAFKA_AUTO_OFFSET_RESET', 'latest')
    api_host: str = os.getenv('API_HOST', '127.0.0.1')
    api_port: int = int(os.getenv('API_PORT', '8000'))
    cors_origins: tuple = tuple(x.strip() for x in os.getenv('CORS_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173').split(',') if x.strip())
    cors_origin_regex: str = os.getenv('CORS_ORIGIN_REGEX', '').strip() or (
        r'^https://(?:[a-z0-9-]+\.)*frostguard-dashboard\.pages\.dev$'
    )
    def validate(self):
        if self.auto_offset_reset not in {'latest', 'earliest', 'error'}: raise ValueError('Invalid KAFKA_AUTO_OFFSET_RESET')
        if self.bootstrap_servers and (not self.username or not self.password): raise ValueError('Kafka credentials are required when a broker is configured')
        if self.group_id == 'frostguard-correlator': raise ValueError('Dashboard consumer group must be separate from correlator')
        return self

settings = Settings()
