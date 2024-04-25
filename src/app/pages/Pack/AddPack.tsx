import {ChangeEvent, useEffect, useState} from 'react'
import {useFormik} from 'formik'
import {apiUrl, processAndAppendImage} from '../../helpers/Helpers'
import {postNotify, frCustomeErrorNotify, errorNotify, slugGenerator} from '@mbs-dev/react-helpers'
import {initPack} from '../../helpers/validation/FormikHelper'
import {packSchema} from '../../helpers/validation/YupSchema'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'
import useApiRequest from '@mbs-dev/api-request'

const AddPack = () => {
  const {apiRequest} = useApiRequest()
  const [isloading, setIsLoading] = useState(false)
  const processAndPostData = async (formData: FormData) => {
    try {
      setIsLoading(true)
      await processAndAppendImage(formik.values.image as unknown as File, formData, 'imageFile')

      const response = await apiRequest({
        route: `${apiUrl}/packs`,
        method: 'POST',
        data: formData,
      })

      if (response.status === 201) {
        postNotify('Pack')
        setIsLoading(false)
      }
    } catch {
      frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  const formik = useFormik({
    initialValues: initPack,
    validationSchema: packSchema,
    onSubmit: async (values) => {
      setIsLoading(true)
      const formData = new FormData()
      const slug = slugGenerator(values.title)

      formData.append('title', values.title)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/check-pack-by-slug/${slug}`,
          method: 'GET',
        })

        if (response.status === 200) {
          if (response.data.message === 'Found') {
            errorNotify('Pack déjâ exist')
            setIsLoading(false)
          } else {
            formData.append('slug', slug)
            processAndPostData(formData)
          }
        } else {
          frCustomeErrorNotify()
          setIsLoading(false)
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {touched, errors, values, handleChange, handleBlur, handleSubmit} = formik

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='pack' label='Ajouter Un Pack' />

      <div id='pack' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Titre de Pack
                </label>
                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Titre de Pack'
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.title}
                />
                {touched.title && errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.title}</div>
                  </div>
                )}
              </div>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Image
                </label>

                <input
                  type='file'
                  name='image'
                  accept='.png, .jpg, .jpeg, .webp'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0])
                    }
                  }}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
                  </div>
                )}
              </div>
          
            </div>

          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddPack
