const getQuizQuestions = async (req, res, next) => {
  try {
    const { QuizQuestion } = req.app.get('models');
    const questions = await QuizQuestion.findAll({
      where: { isActive: true },
      attributes: ['id', 'category', 'question', 'optionA', 'optionB', 'optionC', 'optionD', 'correctOption', 'explanation']
    });

    res.json({ success: true, questions });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getQuizQuestions
};
