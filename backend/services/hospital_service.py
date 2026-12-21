
from contextlib import closing

from backend.database import get_connection


# ==========================================
# GET SUPPORTED CITIES
# ==========================================

def get_cities():

    query = """
        SELECT DISTINCT city
        FROM hospitals
        ORDER BY city
    """

    with closing(get_connection()) as conn:

        with conn.cursor() as cursor:

            cursor.execute(query)

            return [
                row["city"]
                for row in cursor.fetchall()
            ]


# ==========================================
# GET TREATMENT CATALOG
# ==========================================

def get_treatments():

    query = """
        SELECT
            treatment_id,
            name,
            specialty,
            base_cost,
            stay_days
        FROM treatments
        ORDER BY name
    """

    with closing(get_connection()) as conn:

        with conn.cursor() as cursor:

            cursor.execute(query)

            return [
                dict(row)
                for row in cursor.fetchall()
            ]


# ==========================================
# FIND HOSPITALS FOR A SPECIFIC TREATMENT
# ==========================================

def find_care_options(
    city,
    treatment,
    hospital_category=None,
    room_category="general"
):

    query = """
        SELECT *
        FROM care_options
        WHERE LOWER(city) = LOWER(%s)
        AND LOWER(treatment) = LOWER(%s)
        AND room_category = %s
    """

    params = [
        city,
        treatment,
        room_category
    ]

    if hospital_category:

        query += " AND category = %s"

        params.append(hospital_category)

    query += """
        ORDER BY medical_total ASC
        LIMIT 30
    """

    with closing(get_connection()) as conn:

        with conn.cursor() as cursor:

            cursor.execute(query, tuple(params))

            return [
                dict(row)
                for row in cursor.fetchall()
            ]


# ==========================================
# GENERAL HOSPITAL DISCOVERY
# ==========================================

def find_hospitals(
    city,
    specialty=None,
    hospital_category=None
):

    query = """
        SELECT
            hospital_id,
            name AS hospital_name,
            city,
            category,
            latitude,
            longitude,
            specialties,
            source_type
        FROM hospitals
        WHERE LOWER(city) = LOWER(%s)
    """

    params = [city]

    if specialty:

        query += " AND specialties ILIKE %s"

        params.append(f"%{specialty}%")

    if hospital_category:

        query += " AND category = %s"

        params.append(hospital_category)

    query += """
        ORDER BY name
        LIMIT 20
    """

    with closing(get_connection()) as conn:

        with conn.cursor() as cursor:

            cursor.execute(query, tuple(params))

            return [
                dict(row)
                for row in cursor.fetchall()
            ]


# ==========================================
# GET AVAILABLE SPECIALTIES
# ==========================================

def get_specialties():

    query = """
        SELECT DISTINCT specialty
        FROM treatments
        ORDER BY specialty
    """

    with closing(get_connection()) as conn:

        with conn.cursor() as cursor:

            cursor.execute(query)

            return [
                row["specialty"]
                for row in cursor.fetchall()
            ]


# ==========================================
# GET GOVERNMENT SCHEMES
# ==========================================

def get_schemes():

    query = """
        SELECT *
        FROM schemes
        ORDER BY name
    """

    with closing(get_connection()) as conn:

        with conn.cursor() as cursor:

            cursor.execute(query)

            return [
                dict(row)
                for row in cursor.fetchall()
            ]
