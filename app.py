from flask import Flask, jsonify, request, abort
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Sample heritage sites data
heritage_sites = [
    {
        "id": 1,
        "name": "Machu Picchu",
        "location": "Cusco Region, Peru",
        "type": "Archaeological",
        "at_risk": False,
        "description": "15th-century Inca citadel set high in the Andes Mountains, a UNESCO World Heritage Site.",
        "year_listed": 1983,
        "image_url": "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=600"
    },
    {
        "id": 2,
        "name": "Venice and its Lagoon",
        "location": "Veneto, Italy",
        "type": "Cultural",
        "at_risk": True,
        "description": "A city built on more than 100 small islands in a lagoon, threatened by rising sea levels and mass tourism.",
        "year_listed": 1987,
        "image_url": "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=600"
    },
    {
        "id": 3,
        "name": "Great Barrier Reef",
        "location": "Queensland, Australia",
        "type": "Natural",
        "at_risk": True,
        "description": "The world's largest coral reef system, suffering severe bleaching due to climate change.",
        "year_listed": 1981,
        "image_url": "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?w=600"
    },
    {
        "id": 4,
        "name": "Angkor Wat",
        "location": "Siem Reap, Cambodia",
        "type": "Archaeological",
        "at_risk": False,
        "description": "The largest religious monument in the world, originally constructed as a Hindu temple in the 12th century.",
        "year_listed": 1992,
        "image_url": "https://images.unsplash.com/photo-1508009603885-50cf7c8dd0d5?w=600"
    },
    {
        "id": 5,
        "name": "Palmyra",
        "location": "Homs Governorate, Syria",
        "type": "Archaeological",
        "at_risk": True,
        "description": "Ancient Semitic city with remarkable Greco-Roman ruins, severely damaged during recent conflicts.",
        "year_listed": 1980,
        "image_url": "https://images.unsplash.com/photo-1565010344943-d3b3858c2c09?w=600"
    },
    {
        "id": 6,
        "name": "Stonehenge",
        "location": "Wiltshire, England",
        "type": "Archaeological",
        "at_risk": False,
        "description": "Prehistoric monument consisting of a ring of standing stones, each around 13 feet high.",
        "year_listed": 1986,
        "image_url": "https://images.unsplash.com/photo-1599833975787-5c143f373c30?w=600"
    },
    {
        "id": 7,
        "name": "Yellowstone National Park",
        "location": "Wyoming/Montana/Idaho, USA",
        "type": "Natural",
        "at_risk": False,
        "description": "The world's first national park, known for its geothermal features and diverse wildlife.",
        "year_listed": 1978,
        "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600"
    },
    {
        "id": 8,
        "name": "Leptis Magna",
        "location": "Al Khums, Libya",
        "type": "Archaeological",
        "at_risk": True,
        "description": "One of the most spectacular and unspoiled Roman ruins in the Mediterranean world.",
        "year_listed": 1982,
        "image_url": "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=600"
    }
]

next_id = len(heritage_sites) + 1


@app.route("/", methods=["GET"])
def status():
    """API health check route."""
    return jsonify({
        "status": "ok",
        "message": "PreserveMy.World Heritage Sites API is running",
        "version": "1.0.0",
        "endpoints": {
            "GET /": "API status",
            "GET /api/sites": "List all heritage sites",
            "GET /api/sites/<id>": "Get a single site by ID",
            "POST /api/sites": "Add a new heritage site"
        }
    })


@app.route("/api/sites", methods=["GET"])
def get_sites():
    """Return all heritage sites, with optional filtering."""
    at_risk_filter = request.args.get("at_risk")
    site_type_filter = request.args.get("type")

    filtered = heritage_sites

    if at_risk_filter is not None:
        value = at_risk_filter.lower() == "true"
        filtered = [s for s in filtered if s["at_risk"] == value]

    if site_type_filter:
        filtered = [s for s in filtered if s["type"].lower() == site_type_filter.lower()]

    return jsonify({
        "count": len(filtered),
        "sites": filtered
    })


@app.route("/api/sites/<int:site_id>", methods=["GET"])
def get_site(site_id):
    """Return a single heritage site by ID."""
    site = next((s for s in heritage_sites if s["id"] == site_id), None)
    if site is None:
        abort(404, description=f"Site with ID {site_id} not found.")
    return jsonify(site)


@app.route("/api/sites", methods=["POST"])
def add_site():
    """Add a new heritage site."""
    global next_id
    data = request.get_json()

    if not data:
        abort(400, description="Request body must be valid JSON.")

    required_fields = ["name", "location", "type"]
    missing = [f for f in required_fields if f not in data or not data[f]]
    if missing:
        abort(400, description=f"Missing required fields: {', '.join(missing)}")

    valid_types = ["Archaeological", "Cultural", "Natural", "Mixed"]
    if data["type"] not in valid_types:
        abort(400, description=f"'type' must be one of: {', '.join(valid_types)}")

    new_site = {
        "id": next_id,
        "name": data["name"],
        "location": data["location"],
        "type": data["type"],
        "at_risk": bool(data.get("at_risk", False)),
        "description": data.get("description", ""),
        "year_listed": data.get("year_listed", None),
        "image_url": data.get("image_url", "")
    }

    heritage_sites.append(new_site)
    next_id += 1

    return jsonify(new_site), 201


@app.errorhandler(400)
def bad_request(e):
    return jsonify({"error": "Bad Request", "message": str(e.description)}), 400


@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Not Found", "message": str(e.description)}), 404


if __name__ == "__main__":
    print("🌍 PreserveMy.World Heritage Sites API starting...")
    print("   Running on http://0.0.0.0:5000")
    print("   Also accessible at http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
