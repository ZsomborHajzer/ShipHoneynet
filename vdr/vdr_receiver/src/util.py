import random
import numpy as np

def get_random_signal_strength(previous_number, range_min, range_max, close_factor):
    # Generate a new random number within a range around the previous number
    range_size = range_max - range_min
    offset = random.uniform(-range_size * close_factor, range_size * close_factor)
    new_number = previous_number + offset
    
    # Ensure the new number stays within the specified range
    new_number = max(min(new_number, range_max), range_min)
    return new_number

def rotate_vector(vector, angle, axis):
    # Rodrigues' rotation formula
    axis /= np.linalg.norm(axis)
    cross_product = np.cross(axis, vector)
    return vector * np.cos(angle) + cross_product * np.sin(angle) + axis * np.dot(axis, vector) * (1 - np.cos(angle))

def calculate_sat_position(longitude, latitude, elevation, azimuth, satelliteAltitude=20200, earthRadius=6371):
    # 1. Basic trigonometry
    r1 = earthRadius
    r2 = r1 + satelliteAltitude
    elevation_angle = np.radians(elevation) + np.pi / 2
    inscribed_angle = np.arcsin(r1 * np.sin(elevation_angle) / r2)  # Law of Sines
    central_angle = np.pi - elevation_angle - inscribed_angle  # Internal angles sum = pi

    # 2. Rotate vector based on angles
    lat_lon_axis = np.array([1.0, 0.0, 0.0], dtype=np.float64)

    # Rotate negative latitude angle along y axis
    lat_lon_axis = rotate_vector(lat_lon_axis, np.radians(-latitude), np.array([0.0, 1.0, 0.0]))

    # Rotate longitude angle along z axis
    lat_lon_axis = rotate_vector(lat_lon_axis, np.radians(longitude), np.array([0.0, 0.0, 1.0]))

    # The 3rd axis is on the earth's tangent plane of device location
    third_axis = np.array([0.0, 0.0, 1.0 / lat_lon_axis[2]]) - lat_lon_axis
    third_axis /= np.linalg.norm(third_axis)

    # Rotate azimuth angle
    third_axis = rotate_vector(third_axis, 1.5 * np.pi - np.radians(azimuth), lat_lon_axis)

    # Rotate elevation angle
    result_vector = rotate_vector(lat_lon_axis, -central_angle, third_axis)

    # 3. Print result
    result_latitude = np.degrees(np.pi / 2 - np.arccos(result_vector[2]))
    result_longitude = np.degrees(np.arctan2(result_vector[1], result_vector[0]))
    return result_longitude, result_latitude