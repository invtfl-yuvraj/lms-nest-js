/* eslint-disable no-useless-catch */
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RegisterDto } from '../auth/dto/registerUser.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import { LoginDto } from '../auth/dto/loginUser.dto';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async createUser(registerUserDto: RegisterDto) {
    try {
      return await this.userModel.create(registerUserDto);
    } catch (error) {
      const err = error as { code?: number };

      const DuplicateKeyErrorCode = 11000;

      if (err.code === DuplicateKeyErrorCode) {
        throw new ConflictException(
          `Email ${registerUserDto.email} already exists`,
        );
      }
      throw error;
    }
  }

  async getUser(loginUserDto: LoginDto) {
    try {
      const user = await this.userModel.findOne({ email: loginUserDto.email });

      if (!user) {
        throw new NotFoundException(
          `User with email ${loginUserDto.email} not found`,
        );
      }
      return { sub: user._id, email: user.email, password: user.password };
    } catch (error) {
      throw error;
    }
  }

  async getUserById(userId: string) {
    try {
      const user = await this.userModel.findById(userId).select('-password');

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  async getUserRole(userId: string) {
    try {
      const user = await this.userModel.findById(userId).select('role');

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }
      return user.role;
    } catch (error) {
      throw error;
    }
  }
}
