const mongoose = require('mongoose');
const { Application, APPLICATION_STATUSES } = require('../models/Application');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const createApplication = async (req, res, next) => {
  try {
    const {
      company,
      role,
      description,
      applicationDate,
      status,
      location,
      jobLink,
      notes,
    } = req.body;

    const application = await Application.create({
      user: req.user._id,
      company,
      role,
      description: description || '',
      applicationDate: applicationDate || new Date(),
      status: status || 'Applied',
      location: location || '',
      jobLink: jobLink || '',
      notes: notes || '',
    });

    res.status(201).json({
      message: 'Application added successfully.',
      application,
    });
  } catch (err) {
    next(err);
  }
};

const getApplications = async (req, res, next) => {
  try {
    const { search, status, sort } = req.query;

    const query = { user: req.user._id };

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({
          message: `Invalid status filter. Must be one of: ${APPLICATION_STATUSES.join(', ')}`,
        });
      }
      query.status = status;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ company: safePattern }, { role: safePattern }];
    }

    const sortOption =
      sort === 'oldest'
        ? { applicationDate: 1, createdAt: 1 }
        : { applicationDate: -1, createdAt: -1 };

    const applications = await Application.find(query).sort(sortOption);

    res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (err) {
    next(err);
  }
};

const getApplicationStats = async (req, res, next) => {
  try {
    const aggregated = await Application.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      total: 0,
      Applied: 0,
      Assessment: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };

    for (const row of aggregated) {
      if (Object.prototype.hasOwnProperty.call(stats, row._id)) {
        stats[row._id] = row.count;
        stats.total += row.count;
      }
    }

    res.status(200).json({ stats });
  } catch (err) {
    next(err);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid application ID.' });
    }

    const application = await Application.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.status(200).json({ application });
  } catch (err) {
    next(err);
  }
};

const updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid application ID.' });
    }

    const allowedFields = [
      'company',
      'role',
      'description',
      'applicationDate',
      'status',
      'location',
      'jobLink',
      'notes',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const application = await Application.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.status(200).json({
      message: 'Application updated successfully.',
      application,
    });
  } catch (err) {
    next(err);
  }
};

const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid application ID.' });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.status(200).json({
      message: 'Application deleted successfully.',
      deletedId: application._id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
