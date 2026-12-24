"""Per-service modules for the Calculators & Converters category."""
from importlib import import_module

SERVICES = {
    'emi-calculator': import_module('.emi_calculator', __name__),
    'sip-calculator': import_module('.sip_calculator', __name__),
    'gst-calculator': import_module('.gst_calculator', __name__),
    'age-date-calculator': import_module('.age_date_calculator', __name__),
    'unit-converter': import_module('.unit_converter', __name__),
    'simple-interest': import_module('.simple_interest', __name__),
    'discount-calculator': import_module('.discount_calculator', __name__),
    'profit-margin': import_module('.profit_margin', __name__),
    'salary-breakdown': import_module('.salary_breakdown', __name__),
    'fd-rd-calculator': import_module('.fd_rd_calculator', __name__),
    'tip-bill-splitter': import_module('.tip_bill_splitter', __name__),
    'add-subtract-days': import_module('.add_subtract_days', __name__),
    'timezone-converter': import_module('.timezone_converter', __name__),
    'stopwatch-countdown': import_module('.stopwatch_countdown', __name__),
    'pomodoro-timer': import_module('.pomodoro_timer', __name__),
    'bmi-calculator': import_module('.bmi_calculator', __name__),
    'bmr-calorie-calculator': import_module('.bmr_calorie_calculator', __name__),
    'water-intake-calculator': import_module('.water_intake_calculator', __name__),
    'pregnancy-due-date': import_module('.pregnancy_due_date', __name__),
    'length-area-converter': import_module('.length_area_converter', __name__),
    'weight-mass-converter': import_module('.weight_mass_converter', __name__),
    'speed-converter': import_module('.speed_converter', __name__),
    'data-storage-converter': import_module('.data_storage_converter', __name__),
    'fuel-cost-calculator': import_module('.fuel_cost_calculator', __name__),
    'gpa-percentage': import_module('.gpa_percentage', __name__),
    'screen-ppi-calculator': import_module('.screen_ppi_calculator', __name__),
    'random-wheel': import_module('.random_wheel', __name__),
    'dice-coin-flipper': import_module('.dice_coin_flipper', __name__),
}
BACKEND_SERVICES = {service_id: module.run for service_id, module in SERVICES.items() if module.BACKEND_SUPPORTED}
__all__ = ["BACKEND_SERVICES", "SERVICES"]
