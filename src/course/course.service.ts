import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { Course } from './schemas/course.schema';

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course.name)
    private readonly courseModel: Model<Course>,
  ) {}

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid course id');
    }
  }

  private ensureCourseExists(
    course: Course | null,
    id: string,
  ): asserts course is Course {
    if (!course) {
      throw new NotFoundException(`Course not found with id: ${id}`);
    }
  }

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    try {
      return await this.courseModel.create(createCourseDto);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException('Failed to create course');
    }
  }

  async findAll(): Promise<Course[]> {
    return await this.courseModel.find().exec();
  }

  async findOne(id: string): Promise<Course> {
    this.validateObjectId(id);

    const course = await this.courseModel.findById(id).exec();

    this.ensureCourseExists(course, id);

    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    this.validateObjectId(id);

    const updatedCourse = await this.courseModel
      .findByIdAndUpdate(id, updateCourseDto, {
        new: true,
        runValidators: true,
      })
      .exec();

    this.ensureCourseExists(updatedCourse, id);

    return updatedCourse;
  }

  async remove(id: string): Promise<{ message: string; course: Course }> {
    this.validateObjectId(id);

    const deletedCourse = await this.courseModel.findByIdAndDelete(id).exec();

    this.ensureCourseExists(deletedCourse, id);

    return { message: 'Course successfully deleted', course: deletedCourse };
  }
}
