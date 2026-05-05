import os
import json
import hashlib
import redis.asyncio as redis
import logging

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

class CacheService:
    def __init__(self):
        try:
            self.client = redis.from_url(REDIS_URL, decode_responses=True)
        except Exception as e:
            logging.warning(f"Failed to connect to Redis: {e}. Caching disabled.")
            self.client = None

    async def get(self, key: str):
        if not self.client:
            return None
        try:
            data = await self.client.get(key)
            if data:
                return json.loads(data)
        except Exception as e:
            logging.error(f"Redis get failed: {e}")
        return None

    async def set(self, key: str, value: any, ttl_seconds: int = 3600):
        if not self.client:
            return False
        try:
            await self.client.setex(key, ttl_seconds, json.dumps(value))
            return True
        except Exception as e:
            logging.error(f"Redis set failed: {e}")
        return False

    async def delete(self, key: str):
        if not self.client:
            return False
        try:
            await self.client.delete(key)
            return True
        except Exception as e:
            logging.error(f"Redis delete failed: {e}")
        return False

    # Helpers for specific use cases
    def get_image_hash(self, image_bytes: bytes) -> str:
        return hashlib.md5(image_bytes).hexdigest()

    async def get_cached_inference(self, image_hash: str):
        return await self.get(f"inference:{image_hash}")

    async def set_cached_inference(self, image_hash: str, results: list):
        await self.set(f"inference:{image_hash}", results, ttl_seconds=3600)

    async def get_cached_dashboard_stats(self):
        return await self.get("stats:dashboard")

    async def set_cached_dashboard_stats(self, stats: dict):
        await self.set("stats:dashboard", stats, ttl_seconds=300)

    async def get_cached_language(self, phone: str):
        return await self.get(f"lang:{phone}")

    async def set_cached_language(self, phone: str, language: str):
        await self.set(f"lang:{phone}", language, ttl_seconds=604800)
