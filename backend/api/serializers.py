from rest_framework import serializers
from .models import Usuario, Transaccion

class UsuarioSerializer(serializers.ModelSerializer):
    balance = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = Usuario
        fields = ['email', 'username', 'first_name', 'last_name', 'balance']

class TransaccionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaccion
        fields = '__all__' 
        read_only_fields = ['usuario']
    
class RegistroSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['email', 'password', 'first_name', 'last_name']
        extra_kwargs = {
            'password': {'write_only': True},
            'first_name': {'required': True},
            'last_name': {'required': False},
            }

    def create(self, validated_data):
        user = Usuario.objects.create_user(
            email=validated_data['email'],
            username=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data.get('last_name','') #usamos get ya que last_name es opcional
        )
        return user

class FileUploadSerializer(serializers.Serializer):
    archivo = serializers.FileField()