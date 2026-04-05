from django.db import models


class User(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    email = models.EmailField(max_length=100, unique=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    password = models.CharField(max_length=255)
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'users'


class Animal(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    image = models.CharField(max_length=255)
    category = models.CharField(max_length=255)

    class Meta:
        managed = False
        db_table = 'animals'


class AnimalFavorite(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, models.DO_NOTHING, db_column='user_id')
    animal_name = models.CharField(max_length=100)
    added_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'animal_favorites'


class UserPreference(models.Model):
    user = models.OneToOneField(User, models.DO_NOTHING, db_column='user_id', primary_key=True)
    animal_order = models.JSONField(null=True, blank=True)
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'user_preferences'


class TicketType(models.Model):
    code = models.CharField(max_length=50, primary_key=True)
    name = models.CharField(max_length=255)
    price = models.IntegerField()
    description = models.CharField(max_length=255)

    class Meta:
        managed = False
        db_table = 'ticket_types'


class Ticket(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, models.DO_NOTHING, db_column='user_id')
    type = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    purchase_date = models.DateTimeField()
    visit_date = models.DateField()

    class Meta:
        managed = False
        db_table = 'tickets'


class ExcursionCatalog(models.Model):
    id = models.CharField(max_length=50, primary_key=True)
    name = models.CharField(max_length=255)
    price = models.IntegerField()
    duration = models.CharField(max_length=100)
    image = models.CharField(max_length=255)
    max_people = models.IntegerField()
    description = models.TextField()

    class Meta:
        managed = False
        db_table = 'excursion_catalog'


class Excursion(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, models.DO_NOTHING, db_column='user_id')
    excursion_type = models.CharField(max_length=255)
    participants_count = models.IntegerField()
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    excursion_date = models.DateField()
    status = models.CharField(max_length=20)

    class Meta:
        managed = False
        db_table = 'excursions'


class PromoCode(models.Model):
    code = models.CharField(max_length=50, primary_key=True)
    bonus = models.IntegerField()
    description = models.CharField(max_length=255)
    active = models.BooleanField()

    class Meta:
        managed = False
        db_table = 'promo_codes'


class PurchaseHistory(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, models.DO_NOTHING, db_column='user_id')
    type = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, default='completed')
    purchase_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'purchase_history'


class Review(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, models.DO_NOTHING, db_column='user_id')
    ticket = models.ForeignKey(Ticket, models.DO_NOTHING, db_column='ticket_id')
    rating = models.IntegerField()
    subject = models.CharField(max_length=20)
    message = models.TextField()
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'reviews'
